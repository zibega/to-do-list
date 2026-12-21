import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Header, HeaderNavItem } from './Header';

const NAV_ITEMS: HeaderNavItem[] = [
  { to: '/projects', label: 'Projects', icon: <span>P</span> },
  { to: '/', label: 'Board', icon: <span>B</span> },
];

describe('Header', () => {
  it('highlights active route link including nested project route', () => {
    render(
      <MemoryRouter initialEntries={['/projects/proj-1']}>
        <Header items={NAV_ITEMS} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /Projects/i })).toHaveClass('header-link--active');
    expect(screen.getByRole('link', { name: /Board/i })).not.toHaveClass('header-link--active');
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });

  it('renders Logout button and calls onLogout', () => {
    const onLogout = jest.fn();

    render(
      <MemoryRouter initialEntries={['/']}>
        <Header items={NAV_ITEMS} onLogout={onLogout} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /Board/i })).toHaveClass('header-link--active');
    userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
