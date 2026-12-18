import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Input } from './Input';

describe('Input', () => {
  it('handles typing and clearable button in uncontrolled and controlled modes', () => {
    render(<Input label="Title" clearable defaultValue="Hello" />);

    const input = screen.getByLabelText('Title');
    expect(input).toHaveValue('Hello');

    userEvent.click(screen.getByRole('button', { name: 'Очистить поле' }));
    expect(input).toHaveValue('');

    const onClear = jest.fn();
    render(<Input label="Search" clearable value="abc" onChange={jest.fn()} onClear={onClear} />);
    userEvent.click(screen.getByRole('button', { name: 'Очистить поле' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('toggles password visibility', () => {
    render(<Input type="password" label="Password" />);

    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');

    userEvent.click(screen.getByRole('button', { name: 'Показать пароль' }));
    expect(input).toHaveAttribute('type', 'text');

    userEvent.click(screen.getByRole('button', { name: 'Скрыть пароль' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('renders error, helperText and checkbox variant', () => {
    render(<Input label="Name" error="Required" helperText="Hint" />);

    expect(screen.getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.queryByText('Hint')).not.toBeInTheDocument();

    render(<Input type="checkbox" label="Remember" />);
    const checkbox = screen.getByRole('checkbox', { name: 'Remember' });
    userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
  });
});
