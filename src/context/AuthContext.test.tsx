import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authApi } from '../api/authApi';
import { AuthProvider, useAuth } from './AuthContext';

jest.mock('../api/authApi', () => ({
  authApi: {
    getMe: jest.fn(),
    signIn: jest.fn(),
    signOut: jest.fn(),
  },
}));

const mockAuthApi = authApi as jest.Mocked<typeof authApi>;

const mockUser = {
  id: 'u-1',
  email: null,
  username: 'roman',
  role: 'user',
  createdAt: '2026-12-09T19:27:14.586Z',
};

const AuthConsumer = () => {
  const { user, isAuth, login, logout } = useAuth();

  return (
    <div>
      <span>{isAuth ? `Auth:${user?.username}` : 'Guest'}</span>
      <button onClick={() => login({ username: 'roman', password: 'secret' })}>SignIn</button>
      <button onClick={() => logout().catch(() => {})}>SignOut</button>
    </div>
  );
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('authenticates user when getMe succeeds on mount', async () => {
    mockAuthApi.getMe.mockResolvedValueOnce(mockUser);

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByText('Guest')).toBeInTheDocument();
    expect(await screen.findByText('Auth:roman')).toBeInTheDocument();
  });

  it('keeps Guest state when getMe fails', async () => {
    mockAuthApi.getMe.mockRejectedValueOnce(new Error('401'));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(mockAuthApi.getMe).toHaveBeenCalled();
    });
    expect(screen.getByText('Guest')).toBeInTheDocument();
  });

  it('logs in and logs out user even if signOut fails', async () => {
    mockAuthApi.getMe.mockRejectedValueOnce(new Error('401'));
    mockAuthApi.signIn.mockResolvedValueOnce(mockUser);
    mockAuthApi.signOut.mockRejectedValueOnce(new Error('Network'));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    userEvent.click(screen.getByRole('button', { name: 'SignIn' }));
    expect(await screen.findByText('Auth:roman')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'SignOut' }));
    expect(await screen.findByText('Guest')).toBeInTheDocument();
  });

  it('throws when useAuth is used outside AuthProvider', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<AuthConsumer />)).toThrow('useAuth must be used within an AuthProvider');
    spy.mockRestore();
  });
});