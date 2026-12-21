import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { useTasks } from '../../context';
import { HomePage } from './HomePage';

jest.mock('../../context', () => ({
  useTasks: jest.fn(),
}));

const mockUseTasks = useTasks as jest.Mock;

const LocationProbe = () => {
  const location = useLocation();
  return <span>{`URL:${location.pathname}${location.search}`}</span>;
};

const renderHome = (initialPath = '/projects/p-1') =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/projects/:projectId"
          element={
            <>
              <LocationProbe />
              <HomePage />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );

describe('HomePage', () => {
  const addColumn = jest.fn();
  const updateColumn = jest.fn();
  const deleteColumn = jest.fn();
  const addTask = jest.fn();
  const updateTask = jest.fn();
  const deleteTask = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    addColumn.mockResolvedValue(undefined);
    updateColumn.mockResolvedValue(undefined);
    deleteColumn.mockResolvedValue(undefined);
    addTask.mockResolvedValue(undefined);
    updateTask.mockResolvedValue(undefined);
    deleteTask.mockResolvedValue(undefined);

    mockUseTasks.mockReturnValue({
      columns: [
        { id: 'c-1', title: 'To do' },
        { id: 'c-2', title: 'Done' },
      ],
      tasks: [
        {
          id: 't-1',
          column: 'c-1',
          title: 'Design UI',
          description: 'Figma screen',
          date: '2026-12-10',
          tag: 'Design',
          status: 'done',
        },
        {
          id: 't-2',
          column: 'c-2',
          title: 'Setup API',
          description: 'Axios config',
          date: '2026-12-11',
          status: 'in progress',
        },
      ],
      isLoading: false,
      error: null,
      addColumn,
      updateColumn,
      deleteColumn,
      addTask,
      updateTask,
      deleteTask,
    });
  });

  it('shows loading and error states', () => {
    mockUseTasks.mockReturnValue({
      columns: [],
      tasks: [],
      isLoading: true,
      error: 'Failed to load',
      addColumn,
      updateColumn,
      deleteColumn,
      addTask,
      updateTask,
      deleteTask,
    });

    renderHome();

    expect(screen.getByText('Failed to load')).toBeInTheDocument();
    expect(screen.getByText('Loading board...')).toBeInTheDocument();
  });

  it('filters tasks, syncs search/status with URL and resets filters', () => {
    renderHome();

    userEvent.type(screen.getByPlaceholderText('Search Items'), 'Design');
    expect(screen.getByText('Design UI')).toBeInTheDocument();
    expect(screen.queryByText('Setup API')).not.toBeInTheDocument();
    expect(screen.getByText('URL:/projects/p-1?search=Design')).toBeInTheDocument();

    userEvent.selectOptions(screen.getByLabelText('Status filter'), 'done');
    expect(screen.getByText('URL:/projects/p-1?search=Design&status=done')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByText('Setup API')).toBeInTheDocument();
    expect(screen.getByText('URL:/projects/p-1')).toBeInTheDocument();
  });

  it('creates task, opens task from URL, edits and deletes it', async () => {
    renderHome('/projects/p-1?task=t-1');

    expect(screen.getByRole('heading', { name: 'Edit task' })).toBeInTheDocument();
    const titleInput = screen.getByLabelText('Title');
    expect(titleInput).toHaveValue('Design UI');

    userEvent.clear(titleInput);
    userEvent.type(titleInput, 'Updated UI');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(updateTask).toHaveBeenCalledWith(
        't-1',
        expect.objectContaining({ title: 'Updated UI' }),
      );
    });
    expect(await screen.findByText('URL:/projects/p-1')).toBeInTheDocument();
    userEvent.click(screen.getByText('Setup API'));
    expect(screen.getByText('URL:/projects/p-1?task=t-2')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('heading', { name: 'Delete task?' })).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Удалить' }));

    await waitFor(() => {
      expect(deleteTask).toHaveBeenCalledWith('t-2');
    });
    expect(await screen.findByText('URL:/projects/p-1')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'New Item' }));
    userEvent.type(screen.getByLabelText('Title'), 'Fresh task');
    userEvent.type(screen.getByLabelText('Description'), 'New desc');
    userEvent.click(screen.getByLabelText('Date'));
    userEvent.click(screen.getByRole('button', { name: '15' }));
    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(addTask).toHaveBeenCalledWith(
        expect.objectContaining({ title: 'Fresh task', description: 'New desc', column: 'c-1' }),
      );
    });
  });

  it('creates, edits and deletes columns', async () => {
    renderHome();

    userEvent.click(screen.getByRole('button', { name: '+ Add column' }));
    userEvent.type(screen.getByLabelText('Column name'), 'Blocked');
    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(addColumn).toHaveBeenCalledWith('Blocked');
    });

    const menuButtons = screen.getAllByTitle('Column options');
    userEvent.click(menuButtons[0]);
    userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const colInput = screen.getByLabelText('Column name');
    userEvent.clear(colInput);
    userEvent.type(colInput, 'Backlog');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(updateColumn).toHaveBeenCalledWith('c-1', 'Backlog');
    });

    userEvent.click(screen.getAllByTitle('Column options')[1]);
    userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('heading', { name: 'Delete column?' })).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => {
      expect(deleteColumn).toHaveBeenCalledWith('c-2');
    });
  });
});
