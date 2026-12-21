import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dropdown } from './Dropdown';

describe('Dropdown', () => {
  it('opens menu, calls item onClick and closes menu', () => {
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    render(
      <Dropdown
        trigger="Options"
        items={[
          { label: 'Edit', onClick: onEdit },
          { label: 'Delete', variant: 'danger', onClick: onDelete, disabled: true },
        ]}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Options' }));
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeDisabled();

    userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('closes menu on outside click and respects disabled trigger', () => {
    const onEdit = jest.fn();

    const { rerender } = render(
      <div>
        <span>Outside</span>
        <Dropdown trigger="Options" items={[{ label: 'Edit', onClick: onEdit }]} />
      </div>,
    );

    userEvent.click(screen.getByRole('button', { name: 'Options' }));
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();

    userEvent.click(screen.getByText('Outside'));
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();

    rerender(<Dropdown trigger="Options" items={[{ label: 'Edit', onClick: onEdit }]} disabled />);
    expect(screen.getByRole('button', { name: 'Options' })).toBeDisabled();
  });
});
