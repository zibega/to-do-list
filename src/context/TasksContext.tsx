import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import { useMatch } from 'react-router';
import { TaskPayload, todoistApi, TodoistProject, TodoistTask } from '../api/todoistApi';
import { BoardColumn, BoardTask } from '../components/TaskBoard';
import { DEFAULT_TASK_AVATARS } from '../data/board';
import { FlagStatus } from '../types/IconTypes';

export type NewTaskData = Omit<BoardTask, 'id'>;
export type UpdateTaskData = Partial<NewTaskData>;

export interface TasksContextValue {
  projects: TodoistProject[];
  project: TodoistProject | null;
  columns: BoardColumn[];
  tasks: BoardTask[];
  isLoading: boolean;
  error: string | null;
  addProject: (name: string) => Promise<void>;
  addColumn: (name: string) => Promise<void>;
  addTask: (task: NewTaskData) => Promise<void>;
  updateTask: (id: string, updatedData: UpdateTaskData) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateProject: (id: string, name: string) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  updateColumn: (id: string, name: string) => Promise<void>;
  deleteColumn: (id: string) => Promise<void>;
}

const TasksContext = createContext<TasksContextValue | null>(null);

const STATUS_BY_PRIORITY: Record<number, FlagStatus> = {
  4: 'reject',
  3: 'in progress',
};

const PRIORITY_BY_STATUS: Record<FlagStatus, number> = {
  reject: 4,
  'in progress': 3,
  done: 2,
};

const DATE_FORMATS = ['YYYY-MM-DD', 'YYYY-MM-DD HH:mm:ss', 'MMM D', 'MMM D, YYYY', moment.ISO_8601];

const toApiDate = (date?: string): string | undefined => {
  if (!date) return undefined;
  const parsed = moment(date, DATE_FORMATS, true);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : undefined;
};

const toApiPayload = (data: UpdateTaskData): Partial<TaskPayload> => ({
  ...(data.title !== undefined ? { content: data.title } : {}),
  ...(data.description !== undefined ? { description: data.description } : {}),
  ...(data.tag !== undefined ? { labels: data.tag ? [data.tag] : [] } : {}),
  ...(data.status !== undefined ? { priority: PRIORITY_BY_STATUS[data.status] } : {}),
  ...(data.date !== undefined ? { due_date: toApiDate(data.date) } : {}),
});

const mapTask = (task: TodoistTask, fallbackColumnId: string): BoardTask => {
  const rawDate = task.due?.date ?? task.added_at;
  return {
    id: task.id,
    column: task.section_id ?? fallbackColumnId,
    title: task.content,
    description: task.description,
    date: rawDate ? moment(rawDate).format('MMM D') : '',
    tag: task.labels[0],
    status: STATUS_BY_PRIORITY[task.priority] ?? 'done',
    avatars: DEFAULT_TASK_AVATARS,
  };
};

export const TasksProvider = ({ children }: { children: React.ReactNode }) => {
  const projectMatch = useMatch('/projects/:projectId');
  const projectIdFromUrl = projectMatch?.params.projectId;

  const [projects, setProjects] = useState<TodoistProject[]>([]);
  const [columns, setColumns] = useState<BoardColumn[]>([]);
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [isProjectsLoading, setIsProjectsLoading] = useState(true);
  const [isBoardLoading, setIsBoardLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadProjects = async () => {
      setIsProjectsLoading(true);
      setError(null);

      try {
        const data = await todoistApi.getProjects();
        setProjects(data);
      } catch {
        setError('Unable to load projects');
      } finally {
        setIsProjectsLoading(false);
      }
    };

    loadProjects();
  }, []);

  const project = useMemo(
    () =>
      projects.find((item) => item.id === projectIdFromUrl) ??
      projects.find((item) => item.name !== 'Inbox') ??
      projects[0] ??
      null,
    [projects, projectIdFromUrl],
  );

  const activeProjectId = project?.id;

  useEffect(() => {
    if (!activeProjectId) {
      setColumns([]);
      setTasks([]);
      return;
    }

    let isCancelled = false;

    const loadBoard = async () => {
      setIsBoardLoading(true);
      setError(null);

      try {
        const [sectionsData, tasksData] = await Promise.all([
          todoistApi.getSections(activeProjectId),
          todoistApi.getTasks(activeProjectId),
        ]);

        if (isCancelled) return;

        const boardColumns = [...sectionsData]
          .sort((a, b) => a.section_order - b.section_order)
          .map((section) => ({ id: section.id, title: section.name }));

        const fallbackColumnId = boardColumns[0]?.id ?? '';

        setColumns(boardColumns);
        setTasks(tasksData.map((task) => mapTask(task, fallbackColumnId)));
      } catch {
        if (!isCancelled) {
          setError('Unable to load board');
        }
      } finally {
        if (!isCancelled) {
          setIsBoardLoading(false);
        }
      }
    };

    loadBoard();

    return () => {
      isCancelled = true;
    };
  }, [activeProjectId]);

  const addProject = useCallback(async (name: string) => {
    setError(null);

    try {
      const created = await todoistApi.createProject(name);
      setProjects((prev) => [...prev, created]);
    } catch {
      setError('Unable to load project');
    }
  }, []);

  const addColumn = useCallback(
    async (name: string) => {
      if (!activeProjectId) return;
      setError(null);

      try {
        const created = await todoistApi.createSection(activeProjectId, name);
        setColumns((prev) => [...prev, { id: created.id, title: created.name }]);
      } catch {
        setError('Unable to load column');
      }
    },
    [activeProjectId],
  );

  const addTask = useCallback(
    async (taskData: NewTaskData) => {
      if (!activeProjectId) return;
      setError(null);

      try {
        const created = await todoistApi.createTask({
          ...toApiPayload(taskData),
          content: taskData.title,
          project_id: activeProjectId,
          section_id: taskData.column || undefined,
        });
        setTasks((prev) => [...prev, mapTask(created, columns[0]?.id ?? '')]);
      } catch {
        setError('Unable to create task');
      }
    },
    [activeProjectId, columns],
  );

  const updateTask = useCallback(
    async (id: string, updatedData: UpdateTaskData) => {
      setError(null);

      try {
        const currentTask = tasks.find((task) => task.id === id);
        const updated = await todoistApi.updateTask(id, toApiPayload(updatedData));

        if (updatedData.column && currentTask && updatedData.column !== currentTask.column) {
          await todoistApi.moveTask(id, updatedData.column);
        }

        const mapped = mapTask(updated, columns[0]?.id ?? '');
        setTasks((prev) =>
          prev.map((task) =>
            task.id === id ? { ...mapped, column: updatedData.column ?? mapped.column } : task,
          ),
        );
      } catch {
        setError('Unable to update task');
      }
    },
    [tasks, columns],
  );

  const deleteTask = useCallback(async (id: string) => {
    setError(null);

    try {
      await todoistApi.deleteTask(id);
      setTasks((prev) => prev.filter((task) => task.id !== id));
    } catch {
      setError('Unable to delete task');
    }
  }, []);

  const updateProject = useCallback(async (id: string, name: string) => {
    setError(null);

    try {
      const updated = await todoistApi.updateProject(id, name);
      setProjects((prev) => prev.map((item) => (item.id === id ? updated : item)));
    } catch {
      setError('Unable to update project');
    }
  }, []);

  const deleteProject = useCallback(async (id: string) => {
    setError(null);

    try {
      await todoistApi.deleteProject(id);
      setProjects((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Unable to delete project');
    }
  }, []);

  const updateColumn = useCallback(async (id: string, name: string) => {
    setError(null);

    try {
      const updated = await todoistApi.updateSection(id, name);
      setColumns((prev) =>
        prev.map((col) => (col.id === id ? { ...col, title: updated.name } : col)),
      );
    } catch {
      setError('Unable to update column');
    }
  }, []);

  const deleteColumn = useCallback(async (id: string) => {
    setError(null);

    try {
      await todoistApi.deleteSection(id);
      setColumns((prev) => prev.filter((col) => col.id !== id));
      setTasks((prev) => prev.filter((task) => task.column !== id));
    } catch {
      setError('Unable to delete column');
    }
  }, []);

  const isLoading = isProjectsLoading || isBoardLoading;

  const value = useMemo(
    () => ({
      projects,
      project,
      columns,
      tasks,
      isLoading,
      error,
      addProject,
      addColumn,
      addTask,
      updateTask,
      deleteTask,
      updateProject,
      deleteProject,
      updateColumn,
      deleteColumn,
    }),
    [
      projects,
      project,
      columns,
      tasks,
      isLoading,
      error,
      addProject,
      addColumn,
      addTask,
      updateTask,
      deleteTask,
      updateProject,
      deleteProject,
      updateColumn,
      deleteColumn,
    ],
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
};

export const useTasks = () => {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return context;
};
