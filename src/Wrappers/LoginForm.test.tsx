import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useAuth } from '../context';
import { LoginForm } from './LoginForm';

jest.mock('../context', () => ({
  useAuth: jest.fn(),
}));

const mockUseAuth = useAuth as jest.Mock;

describe('LoginForm', () => {
  const mockLogin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({ login: mockLogin });
  });

  it('shows validation errors and does not call login on empty submit', async () => {
    render(<LoginForm />);

    userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Enter login')).toBeInTheDocument();
    expect(screen.getByText('Enter password')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('trims username and calls login with valid credentials', async () => {
    mockLogin.mockResolvedValueOnce(undefined);
    const onSuccess = jest.fn();

    render(<LoginForm onSuccess={onSuccess} />);

    userEvent.type(screen.getByLabelText('Login'), ' abc ');
    userEvent.type(screen.getByLabelText('Password'), 'password');
    userEvent.click(screen.getByRole('button', { name: 'Login' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        username: 'abc',
        password: 'password',
      });
    });
    expect(onSuccess).toHaveBeenCalled();
  });

  it('shows server error message when login fails with 401', async () => {
    const unauthorizedError = Object.assign(new Error('Unauthorized'), {
      isAxiosError: true,
      response: { status: 401 },
    });
    mockLogin.mockRejectedValueOnce(unauthorizedError);

    render(<LoginForm />);

    userEvent.type(screen.getByLabelText('Login'), 'roman');
    userEvent.type(screen.getByLabelText('Password'), 'wrongpass');
    userEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByText('Inavalid login or password')).toBeInTheDocument();
  });
});
