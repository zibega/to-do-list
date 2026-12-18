import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('applies variant, size, fullWidth classes and icons', () => {
    render(
      <Button
        variant="danger"
        size="lg"
        fullWidth
        leftIcon={<span>L</span>}
        rightIcon={<span>R</span>}
      >
        Save
      </Button>,
    );

    const btn = screen.getByRole('button', { name: /Save/i });
    expect(btn).toHaveClass('bttn', 'danger', 'lg', 'full-width');
    expect(screen.getByText('L')).toBeInTheDocument();
    expect(screen.getByText('R')).toBeInTheDocument();
  });

  it('handles click and blocks click when disabled or loading', () => {
    const onClick = jest.fn();
    const { rerender } = render(<Button onClick={onClick}>Submit</Button>);

    userEvent.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button loading onClick={onClick}>
        Submit
      </Button>,
    );
    const loadingBtn = screen.getByRole('button', { name: 'Loading...' });
    expect(loadingBtn).toBeDisabled();
    userEvent.click(loadingBtn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
