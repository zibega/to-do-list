import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BoardColumn, BoardTask } from '../TaskBoard';
import { TaskModal } from './TaskModal';

const COLUMNS: BoardColumn[] = [
  { id: 'col-1', title: 'To do' },
  { id: 'col-2', title: 'In Progress' },
];

describe('TaskModal', () => {
  it('validates required fields and submits trimmed task data in create mode', async () => {
    const onSubmit = jest.fn();

    render(
      <TaskModal
        isOpen
        columns={COLUMNS}
        defaultColumn="col-1"
        onClose={jest.fn()}
        onSubmit={onSubmit}
      />,
    );

    userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByText('Enter task title')).toBeInTheDocument();
    expect(screen.getByText('Enter task description')).toBeInTheDocument();
    expect(screen.getByText('Select date')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    userEvent.type(screen.getByLabelText('Title'), '  New feature  ');
    userEvent.type(screen.getByLabelText('Description'), '  Details  ');
    userEvent.type(screen.getByLabelText('Tag'), '  Sprint 9  ');
    userEvent.click(screen.getByLabelText('Date'));
    userEvent.click(screen.getByRole('button', { name: '15' }));
    userEvent.selectOptions(screen.getByLabelText('Column'), 'col-2');
    userEvent.selectOptions(screen.getByLabelText('Status'), 'in progress');

    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'New feature',
          description: 'Details',
          tag: 'Sprint 9',
          column: 'col-2',
          status: 'in progress',
        }),
      );
    });
  });

  it('prefills fields and handles Save and Delete in edit mode', async () => {
    const onSubmit = jest.fn();
    const onDelete = jest.fn();
    const initialTask: BoardTask = {
      id: 't-1',
      column: 'col-1',
      title: 'Existing',
      description: 'Desc',
      date: '2026-12-10',
      tag: 'UI',
      status: 'reject',
    };

    render(
      <TaskModal
        isOpen
        columns={COLUMNS}
        defaultColumn="col-1"
        initialTask={initialTask}
        onClose={jest.fn()}
        onSubmit={onSubmit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByLabelText('Title')).toHaveValue('Existing');
    expect(screen.getByLabelText('Column')).toHaveValue('col-1');
    expect(screen.getByLabelText('Status')).toHaveValue('reject');

    userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);

    userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Existing',
          column: 'col-1',
          status: 'reject',
        }),
      );
    });
  });
});