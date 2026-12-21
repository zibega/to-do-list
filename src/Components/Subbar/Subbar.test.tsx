import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Subbar } from './Subbar';

describe('Subbar', () => {
  it('renders title, badge, avatars, extra count and handles action button', () => {
    const onActionClick = jest.fn();

    render(
      <Subbar
        title="Task Management App"
        badge="Sprint 9"
        avatars={['a1.png', 'a2.png']}
        extraMembersCount={4}
        actionLabel="+ Invite"
        onActionClick={onActionClick}
      />,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Task Management App' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sprint 9')).toBeInTheDocument();
    expect(screen.getByAltText('User 1')).toBeInTheDocument();
    expect(screen.getByAltText('User 2')).toBeInTheDocument();
    expect(screen.getByText('+4')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: '+ Invite' }));
    expect(onActionClick).toHaveBeenCalledTimes(1);
  });
});
