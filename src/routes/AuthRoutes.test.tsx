import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useAuth } from '../context';
import { ProtectedRoute, PublicRoute } from './AuthRoutes';

jest.mock('../context', () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.Mock;

const renderRoutes = (initialPath: string) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<div>Login page</div>} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/projects" element={<div>Projects page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('AuthRoutes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('redirects unauthenticated user from /projects to /login', () => {
    mockUseAuth.mockReturnValue({ isAuth: false });

    renderRoutes('/projects');

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('Projects page')).not.toBeInTheDocument();
  });

  it('redirects authenticated user from /login to /projects', () => {
    mockUseAuth.mockReturnValue({ isAuth: true });

    renderRoutes('/login');

    expect(screen.getByText('Projects page')).toBeInTheDocument();
    expect(screen.queryByText('Login page')).not.toBeInTheDocument();
  });
});
