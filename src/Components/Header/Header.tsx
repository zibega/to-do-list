import React from 'react';
import { NavLink } from 'react-router';
import { Button } from '../Button';
import './Header.css';

export interface HeaderNavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

export interface HeaderProps {
  items: HeaderNavItem[];
  onLogout?: () => void;
}

export const Header = ({ items, onLogout }: HeaderProps) => {
  return (
    <header className="header">
      <nav className="header-nav">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `header-link ${isActive ? 'header-link--active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {onLogout && (
        <Button variant="secondary" size="sm" className="header-logout-btn" onClick={onLogout}>
          Logout
        </Button>
      )}
    </header>
  );
};
