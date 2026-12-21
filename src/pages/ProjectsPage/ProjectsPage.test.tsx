import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useTasks } from '../../context';
import { ProjectsPage } from './ProjectsPage';

jest.mock('../../context', () => ({
  useTasks: jest.fn(),
}));

const mockUseTasks = useTasks as jest.Mock;

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/projects']}>
      <Routes>
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:projectId" element={<div>Opened Project Board</div>} />
      </Routes>
    </MemoryRouter>,
  );

describe('ProjectsPage', () => {
  const addProject = jest.fn();
  const updateProject = jest.fn();
  const deleteProject = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    addProject.mockResolvedValue(undefined);
    updateProject.mockResolvedValue(undefined);
    deleteProject.mockResolvedValue(undefined);

    mockUseTasks.mockReturnValue({
      projects: [
        { id: 'p-1', name: 'Design App' },
        { id: 'p-2', name: 'Backend' },
      ],
      project: { id: 'p-1', name: 'Design App' },
      isLoading: false,
      error: null,
      addProject,
      updateProject,
      deleteProject,
    });
  });

  it('shows loading and error states when projects list is empty', () => {
    mockUseTasks.mockReturnValue({
      projects: [],
      project: null,
      isLoading: true,
      error: 'Network error',
      addProject,
      updateProject,
      deleteProject,
    });

    renderPage();

    expect(screen.getByText('Network error')).toBeInTheDocument();
    expect(screen.getByText('Loading projects...')).toBeInTheDocument();
  });

  it('creates, edits, deletes projects and navigates to project board', async () => {
    renderPage();

    expect(screen.getByText('Design App')).toBeInTheDocument();
    expect(screen.getByText('Backend')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: '+ Новый проект' }));
    userEvent.type(screen.getByLabelText('Project name'), 'Marketing');
    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(addProject).toHaveBeenCalledWith('Marketing');
    });

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    userEvent.click(editButtons[0]);
    const input = screen.getByLabelText('Project name');
    userEvent.clear(input);
    userEvent.type(input, 'Design v2');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(updateProject).toHaveBeenCalledWith('p-1', 'Design v2');
    });

    userEvent.click(screen.getAllByRole('button', { name: 'Edit' })[1]);
    userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.getByRole('heading', { name: 'Delete project?' })).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Удалить' }));
    await waitFor(() => {
      expect(deleteProject).toHaveBeenCalledWith('p-2');
    });

    const openButtons = screen.getAllByRole('button', { name: 'Open board' });
    userEvent.click(openButtons[0]);
    expect(screen.getByText('Opened Project Board')).toBeInTheDocument();
  });
});
