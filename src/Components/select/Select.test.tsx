import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Select } from './select';

const OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'done', label: 'Done' },
];

describe('Select', () => {
  it('renders options, placeholder, error and triggers onChange', () => {
    const onChange = jest.fn();

    render(
      <Select
        label="Column"
        placeholder="Choose column"
        options={OPTIONS}
        defaultValue="todo"
        error="Invalid column"
        onChange={onChange}
      />,
    );

    const select = screen.getByLabelText('Column');
    expect(screen.getByRole('option', { name: 'Choose column' })).toBeDisabled();
    expect(screen.getByText('Invalid column')).toBeInTheDocument();

    userEvent.selectOptions(select, 'done');
    expect(onChange).toHaveBeenCalled();
    expect(select).toHaveValue('done');
  });
});