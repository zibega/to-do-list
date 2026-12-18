import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from './Modal';

describe('Modal', () => {
  it('opens and closes dialog based on isOpen and calls onClose', () => {
    const onClose = jest.fn();
    const { rerender } = render(
      <Modal isOpen={false} onClose={onClose} title="Hidden modal">
        <p>Body</p>
      </Modal>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    rerender(
      <Modal isOpen onClose={onClose} title="Visible modal">
        <p>Body</p>
      </Modal>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Visible modal' })).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Закрыть модальное окно' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
