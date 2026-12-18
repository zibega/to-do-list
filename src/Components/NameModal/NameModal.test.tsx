import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NameModal } from './NameModal';

describe('NameModal', () => {
  it('validates empty/whitespace input and submits trimmed value in create mode', async () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();

    render(
      <NameModal
        isOpen
        title="New column"
        label="Column name"
        placeholder="Blocked"
        errorText="Enter column name"
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();

    userEvent.type(screen.getByLabelText('Column name'), '   ');
    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByText('Enter column name')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    userEvent.clear(screen.getByLabelText('Column name'));
    userEvent.type(screen.getByLabelText('Column name'), '  Blocked  ');
    userEvent.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('Blocked');
    });
  });

  it('prefills value and supports Save, Delete and Cancel in edit mode', async () => {
    const onSubmit = jest.fn();
    const onClose = jest.fn();
    const onDelete = jest.fn();

    render(
      <NameModal
        isOpen
        title="Edit column"
        label="Column name"
        placeholder="Blocked"
        errorText="Enter column name"
        initialValue="To do"
        onClose={onClose}
        onSubmit={onSubmit}
        onDelete={onDelete}
      />,
    );

    const input = screen.getByLabelText('Column name');
    expect(input).toHaveValue('To do');

    userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);

    userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    userEvent.clear(input);
    userEvent.type(input, 'In Review');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith('In Review');
    });
  });
});
