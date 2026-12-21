import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { useAuth } from '../../context';
import { UserPage } from './UserPage';

jest.mock('../../context', () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.Mock;

describe('UserPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when user is null', () => {
    mockUseAuth.mockReturnValue({ user: null, logout: jest.fn() });

    render(
      <MemoryRouter>
        <UserPage />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });

  it('displays user details, navigates to projects and calls logout', () => {
    const logout = jest.fn();
    mockUseAuth.mockReturnValue({
      user: {
        id: 'u-1',
        username: 'roman',
        email: null,
        role: 'user',
        createdAt: '2026-12-09T19:27:14.586Z',
      },
      logout,
    });

    render(
      <MemoryRouter initialEntries={['/user']}>
        <Routes>
          <Route path="/user" element={<UserPage />} />
          <Route path="/projects" element={<div>Projects route</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'roman' })).toBeInTheDocument();
    expect(screen.getByText('R')).toBeInTheDocument();
    expect(screen.getByText('No email')).toBeInTheDocument();
    expect(screen.getByText('Dec 9, 2026')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(logout).toHaveBeenCalledTimes(1);

    userEvent.click(screen.getByRole('button', { name: 'To Projects' }));
    expect(screen.getByText('Projects route')).toBeInTheDocument();
  });
});
