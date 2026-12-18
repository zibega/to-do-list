import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskFilters } from './TaskFilters';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'done', label: 'done' },
  { value: 'in progress', label: 'in progress' },
];

describe('TaskFilters', () => {
  it('handles search input, status select, reset and new item click', () => {
    const onSearchChange = jest.fn();
    const onStatusFilterChange = jest.fn();
    const onResetFilters = jest.fn();
    const onNewItemClick = jest.fn();

    const { rerender } = render(
      <TaskFilters
        search=""
        statusFilter="all"
        statusOptions={STATUS_OPTIONS}
        onSearchChange={onSearchChange}
        onStatusFilterChange={onStatusFilterChange}
        onResetFilters={onResetFilters}
        onNewItemClick={onNewItemClick}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Reset' })).not.toBeInTheDocument();

    userEvent.type(screen.getByPlaceholderText('Search Items'), 'a');
    expect(onSearchChange).toHaveBeenCalledWith('a');

    userEvent.selectOptions(screen.getByLabelText('Status filter'), 'done');
    expect(onStatusFilterChange).toHaveBeenCalledWith('done');

    userEvent.click(screen.getByRole('button', { name: 'New Item' }));
    expect(onNewItemClick).toHaveBeenCalledTimes(1);

    rerender(
      <TaskFilters
        search="test"
        statusFilter="done"
        statusOptions={STATUS_OPTIONS}
        onSearchChange={onSearchChange}
        onStatusFilterChange={onStatusFilterChange}
        onResetFilters={onResetFilters}
        onNewItemClick={onNewItemClick}
      />,
    );

    userEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onResetFilters).toHaveBeenCalledTimes(1);
  });
});