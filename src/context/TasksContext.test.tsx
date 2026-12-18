import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosResponse } from 'axios';
import { MemoryRouter, Route, Routes } from 'react-router';
import { todoistApi } from '../api/todoistApi';
import { TasksProvider, useTasks } from './TasksContext';

jest.mock('../api/todoistApi', () => ({
  todoistApi: {
    getProjects: jest.fn(),
    createProject: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
    getSections: jest.fn(),
    createSection: jest.fn(),
    updateSection: jest.fn(),
    deleteSection: jest.fn(),
    getTasks: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    moveTask: jest.fn(),
    deleteTask: jest.fn(),
  },
}));

const mockApi = todoistApi as jest.Mocked<typeof todoistApi>;

const TasksConsumer = () => {
  const {
    projects,
    project,
    columns,
    tasks,
    isLoading,
    error,
    addProject,
    updateProject,
    deleteProject,
    addColumn,
    updateColumn,
    deleteColumn,
    addTask,
    updateTask,
    deleteTask,
  } = useTasks();

  return (
    <div>
      <span>{isLoading ? 'Loading' : 'Ready'}</span>
      {error && <span>Error:{error}</span>}
      <span>ActiveProject:{project?.name ?? 'none'}</span>
      <span>ProjectsCount:{projects.length}</span>
      <span>Columns:{columns.map((c) => c.title).join(',')}</span>
      <span>Tasks:{tasks.map((t) => `${t.title}@${t.column}`).join(',')}</span>

      <button onClick={() => addProject('Marketing')}>AddProject</button>
      <button onClick={() => updateProject('p-1', 'RenamedProject')}>UpdateProject</button>
      <button onClick={() => deleteProject('p-1')}>DeleteProject</button>
      <button onClick={() => addColumn('Blocked')}>AddColumn</button>
      <button onClick={() => updateColumn('s-1', 'Backlog')}>UpdateColumn</button>
      <button onClick={() => deleteColumn('s-1')}>DeleteColumn</button>
      <button
        onClick={() =>
          addTask({
            column: 's-2',
            title: 'New Task',
            description: 'Desc',
            date: '2026-12-20',
            status: 'in progress',
          })
        }
      >
        AddTask
      </button>
      <button
        onClick={() =>
          updateTask('t-1', {
            column: 's-2',
            title: 'Moved Task',
            description: 'Desc',
            date: '2026-12-21',
            status: 'reject',
          })
        }
      >
        MoveTask
      </button>
      <button onClick={() => deleteTask('t-1')}>DeleteTask</button>
    </div>
  );
};

const renderTasks = (initialPath = '/projects') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <TasksProvider>
        <Routes>
          <Route path="/projects" element={<TasksConsumer />} />
          <Route path="/projects/:projectId" element={<TasksConsumer />} />
        </Routes>
      </TasksProvider>
    </MemoryRouter>,
  );

describe('TasksContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockApi.getProjects.mockResolvedValue([
      { id: 'inbox', name: 'Inbox' },
      { id: 'p-1', name: 'Board One' },
      { id: 'p-2', name: 'Board Two' },
    ]);
    mockApi.getSections.mockResolvedValue([
      { id: 's-2', name: 'Done', section_order: 2 },
      { id: 's-1', name: 'To do', section_order: 1 },
    ]);
    mockApi.getTasks.mockResolvedValue([
      {
        id: 't-1',
        section_id: null,
        content: 'Initial Task',
        description: 'Desc',
        labels: [],
        priority: 2,
        due: { date: '2026-12-10' },
        added_at: '2026-12-01T10:00:00Z',
      },
    ]);
  });

  it('skips Inbox by default, sorts sections and maps tasks', async () => {
    renderTasks('/projects');

    expect(await screen.findByText('ActiveProject:Board One')).toBeInTheDocument();
    expect(await screen.findByText('Columns:To do,Done')).toBeInTheDocument();
    expect(await screen.findByText('Tasks:Initial Task@s-1')).toBeInTheDocument();
  });

  it('loads project matching projectId from URL', async () => {
    renderTasks('/projects/p-2');

    expect(await screen.findByText('ActiveProject:Board Two')).toBeInTheDocument();
    await waitFor(() => {
      expect(mockApi.getSections).toHaveBeenCalledWith('p-2');
    });
    expect(mockApi.getTasks).toHaveBeenCalledWith('p-2');
  });

  it('handles project CRUD operations', async () => {
    mockApi.createProject.mockResolvedValueOnce({ id: 'p-3', name: 'Marketing' });
    mockApi.updateProject.mockResolvedValueOnce({ id: 'p-1', name: 'RenamedProject' });
    mockApi.deleteProject.mockResolvedValueOnce({} as AxiosResponse);

    renderTasks('/projects/p-1');
    await screen.findByText('Columns:To do,Done');

    userEvent.click(screen.getByRole('button', { name: 'AddProject' }));
    expect(await screen.findByText('ProjectsCount:4')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'UpdateProject' }));
    expect(await screen.findByText('ActiveProject:RenamedProject')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'DeleteProject' }));
    expect(await screen.findByText('ProjectsCount:3')).toBeInTheDocument();
  });

  it('handles column CRUD and deletes column tasks', async () => {
    mockApi.createSection.mockResolvedValueOnce({ id: 's-3', name: 'Blocked', section_order: 3 });
    mockApi.updateSection.mockResolvedValueOnce({ id: 's-1', name: 'Backlog', section_order: 1 });
    mockApi.deleteSection.mockResolvedValueOnce({} as AxiosResponse);

    renderTasks('/projects/p-1');
    await screen.findByText('Columns:To do,Done');

    userEvent.click(screen.getByRole('button', { name: 'AddColumn' }));
    expect(await screen.findByText('Columns:To do,Done,Blocked')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'UpdateColumn' }));
    expect(await screen.findByText('Columns:Backlog,Done,Blocked')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'DeleteColumn' }));
    expect(await screen.findByText('Columns:Done,Blocked')).toBeInTheDocument();
    expect(screen.getByText('Tasks:')).toBeInTheDocument();
  });

  it('handles task creation, moving between columns and deletion', async () => {
    mockApi.createTask.mockResolvedValueOnce({
      id: 't-2',
      section_id: 's-2',
      content: 'New Task',
      description: 'Desc',
      labels: [],
      priority: 3,
      due: { date: '2026-12-20' },
      added_at: '2026-12-10T10:00:00Z',
    });
    mockApi.updateTask.mockResolvedValueOnce({
      id: 't-1',
      section_id: 's-1',
      content: 'Moved Task',
      description: 'Desc',
      labels: [],
      priority: 4,
      due: { date: '2026-12-21' },
      added_at: '2026-12-01T10:00:00Z',
    });
    mockApi.moveTask.mockResolvedValueOnce({} as AxiosResponse);
    mockApi.deleteTask.mockResolvedValueOnce({} as AxiosResponse);

    renderTasks('/projects/p-1');
    await screen.findByText('Tasks:Initial Task@s-1');

    userEvent.click(screen.getByRole('button', { name: 'AddTask' }));
    expect(await screen.findByText('Tasks:Initial Task@s-1,New Task@s-2')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'MoveTask' }));
    await waitFor(() => {
      expect(mockApi.moveTask).toHaveBeenCalledWith('t-1', 's-2');
    });
    expect(screen.getByText('Tasks:Moved Task@s-2,New Task@s-2')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'DeleteTask' }));
    expect(await screen.findByText('Tasks:New Task@s-2')).toBeInTheDocument();
  });

  it('shows error message when loading projects fails', async () => {
    mockApi.getProjects.mockRejectedValueOnce(new Error('Network'));

    renderTasks('/projects');

    expect(await screen.findByText('Error:Unable to load projects')).toBeInTheDocument();
  });
});
