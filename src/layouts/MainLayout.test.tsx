import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useAuth, useTasks } from '../context';
import { MainLayout } from './MainLayout';

jest.mock('../context', () => ({
  useAuth: jest.fn(),
  useTasks: jest.fn(),
}));

const mockUseAuth = useAuth as jest.Mock;
const mockUseTasks = useTasks as jest.Mock;

const NAV_ITEMS = [{ to: '/projects', label: 'Projects', icon: <span>P</span> }];
const SUBBAR = { title: 'Default Title', badge: 'Sprint 9' };

const renderLayout = (initialPath: string) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<MainLayout navItems={NAV_ITEMS} subbar={SUBBAR} />}>
          <Route path="/projects" element={<div>Projects content</div>} />
          <Route path="/projects/:projectId" element={<div>Board content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('MainLayout', () => {
  const mockLogout = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({ logout: mockLogout });
    mockUseTasks.mockReturnValue({ project: { id: 'p-1', name: 'Task Management App' } });
  });

  it('hides Subbar on /projects page', () => {
    renderLayout('/projects');

    expect(screen.getByText('Projects content')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('renders Subbar with project name on /projects/:projectId and handles Logout', () => {
    renderLayout('/projects/p-1');

    expect(screen.getByText('Board content')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Task Management App' }),
    ).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(mockLogout).toHaveBeenCalledTimes(1);
  });
});
