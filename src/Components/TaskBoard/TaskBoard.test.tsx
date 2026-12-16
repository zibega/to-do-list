import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoardColumn, BoardTask, TaskBoard } from './TaskBoard';

const COLUMNS: BoardColumn[] = [
  { id: 'col-1', title: 'To do' },
  { id: 'col-2', title: 'Done' },
];

const TASKS: BoardTask[] = [
  {
    id: 't-1',
    column: 'col-1',
    title: 'Setup Jest',
    description: 'Configure unit tests',
    date: 'Dec 15',
  },
  {
    id: 't-2',
    column: 'col-1',
    title: 'Write tests',
    description: 'Cover TaskBoard',
    date: 'Dec 16',
  },
];

describe('TaskBoard', () => {
  it('groups tasks by column, shows counts and empty text', () => {
    render(
      <TaskBoard
        columns={COLUMNS}
        tasks={TASKS}
        emptyText="Пока нет задач"
        onAddColumnTask={jest.fn()}
      />,
    );

    const todoSection = screen.getByRole('region', { name: 'To do' });
    const doneSection = screen.getByRole('region', { name: 'Done' });

    expect(within(todoSection).getByText('2')).toBeInTheDocument();
    expect(within(todoSection).getByText('Setup Jest')).toBeInTheDocument();
    expect(within(todoSection).getByText('Write tests')).toBeInTheDocument();

    expect(within(doneSection).getByText('0')).toBeInTheDocument();
    expect(within(doneSection).getByText('Пока нет задач')).toBeInTheDocument();
  });

  it('calls onAddColumnTask and column dropdown actions with exact column', () => {
    const onAddColumnTask = jest.fn();
    const onEditColumn = jest.fn();

    render(
      <TaskBoard
        columns={COLUMNS}
        tasks={TASKS}
        onAddColumnTask={onAddColumnTask}
        onEditColumn={onEditColumn}
      />,
    );

    userEvent.click(screen.getByTitle('Add to Done'));
    expect(onAddColumnTask).toHaveBeenCalledWith('col-2');

    const menuButtons = screen.getAllByTitle('Column options');
    userEvent.click(menuButtons[0]);
    userEvent.click(screen.getByRole('button', { name: 'Edit' }));

    expect(onEditColumn).toHaveBeenCalledWith(expect.objectContaining(COLUMNS[0]));
  });
});
