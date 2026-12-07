import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import moment from 'moment';
import { TaskPayload, todoistApi, TodoistProject, TodoistTask } from '../api/todolistApi';
import { BoardColumn, BoardTask } from '../components/TaskBoard';
import { DEFAULT_TASK_AVATARS } from '../data/board';
import { FlagStatus } from '../types/IconTypes';

export type NewTaskData = Omit<BoardTask, 'id'>;
export type UpdateTaskData = Partial<NewTaskData>;

export interface TasksContextValue {
  project: TodoistProject | null;
  columns: BoardColumn[];
  tasks: BoardTask[];
  isLoading: boolean;
  error: string | null;
  addTask: (task: NewTaskData) => Promise<void>;
  updateTask: (id: string, updatedData: UpdateTaskData) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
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
  const [project, setProject] = useState<TodoistProject | null>(null);
  const [columns, setColumns] = useState<BoardColumn[]>([]);
  const [tasks, setTasks] = useState<BoardTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadBoard = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const projects = await todoistApi.getProjects();
        const activeProject = projects.find((item) => item.name !== 'Inbox') ?? projects[0] ?? null;

        if (!activeProject) {
          setProject(null);
          setColumns([]);
          setTasks([]);
          return;
        }

        const [sectionsData, tasksData] = await Promise.all([
          todoistApi.getSections(activeProject.id),
          todoistApi.getTasks(activeProject.id),
        ]);

        const boardColumns = [...sectionsData]
          .sort((a, b) => a.section_order - b.section_order)
          .map((section) => ({ id: section.id, title: section.name }));

        const fallbackColumnId = boardColumns[0]?.id ?? '';

        setProject(activeProject);
        setColumns(boardColumns);
        setTasks(tasksData.map((task) => mapTask(task, fallbackColumnId)));
      } catch {
        setError('Unable to load board');
      } finally {
        setIsLoading(false);
      }
    };

    loadBoard();
  }, []);

  const addTask = useCallback(
    async (taskData: NewTaskData) => {
      if (!project) return;
      setError(null);

      try {
        const created = await todoistApi.createTask({
          ...toApiPayload(taskData),
          content: taskData.title,
          project_id: project.id,
          section_id: taskData.column || undefined,
        });
        setTasks((prev) => [...prev, mapTask(created, columns[0]?.id ?? '')]);
      } catch {
        setError('Unable to create task');
      }
    },
    [project, columns],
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

  const value = useMemo(
    () => ({ project, columns, tasks, isLoading, error, addTask, updateTask, deleteTask }),
    [project, columns, tasks, isLoading, error, addTask, updateTask, deleteTask],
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