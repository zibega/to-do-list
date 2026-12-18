import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskCard } from './TaskCard';

describe('TaskCard', () => {
  it('renders task info, formats date, shows attachments only above zero and handles click', () => {
    const onClick = jest.fn();

    const { rerender } = render(
      <TaskCard
        title="Build UI"
        description="Finish card layout"
        date="2026-12-10"
        tag="Design"
        attachmentsCount={0}
        avatars={['avatar.png']}
        onClick={onClick}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Build UI' })).toBeInTheDocument();
    expect(screen.getByText('Finish card layout')).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
    expect(screen.getByText('Dec 10')).toBeInTheDocument();
    expect(screen.getByAltText('User 1')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();

    userEvent.click(screen.getByText('Build UI'));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <TaskCard
        title="Build UI"
        description="Finish card layout"
        date="2026-12-10"
        attachmentsCount={3}
      />,
    );
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
