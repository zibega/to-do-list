import { render, screen } from '@testing-library/react';
import { useAuth } from '../../context';
import { LoginPage } from './LoginPage';

jest.mock('../../context', () => ({
  useAuth: jest.fn(),
}));

describe('LoginPage', () => {
  it('renders LoginForm', () => {
    (useAuth as jest.Mock).mockReturnValue({ login: jest.fn() });
    render(<LoginPage />);

    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  });
});
