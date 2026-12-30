import { NavLink, Outlet, useMatch } from 'react-router';
import './MainLayout.css';
import { BoardIcon, HeaderNavItem, Subbar, SubbarProps } from '../components';
import { useAuth, useTasks } from '../context';

export interface MainLayoutProps {
  navItems: HeaderNavItem[];
  subbar: SubbarProps;
}

export const MainLayout = ({ navItems, subbar }: MainLayoutProps) => {
  const { project } = useTasks();
  const { logout, user } = useAuth();
  const isProjectPage = Boolean(useMatch('/projects/:projectId'));
  const profileName = user?.username ?? 'Account';
  const avatarLetter = profileName.charAt(0).toUpperCase();

  return (
    <div className="main-layout">
      <aside className="app-sidebar" aria-label="Main navigation">
        <NavLink className="sidebar-home" to="/" end>
          <span className="sidebar-home-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M3 10.8 12 3l9 7.8-1.3 1.5L18 10.9V20h-5v-6h-2v6H6v-9.1l-1.7 1.4L3 10.8z" />
            </svg>
          </span>
          <span>Home</span>
        </NavLink>

        <nav className="sidebar-workspace" aria-label="Workspace">
          <p className="sidebar-section-label">Workspace</p>
          <div className="sidebar-links">
            {navItems.map((item) => {
              const to = item.label === 'Board' && project?.id ? `/projects/${project.id}` : item.to;
              return (
                <NavLink
                  key={item.label}
                  to={to}
                  end
                  className={({ isActive }) =>
                    `sidebar-link${isActive ? ' sidebar-link--active' : ''}`
                  }
                >
                  <span className="sidebar-link-icon" aria-hidden="true">
                    {item.label === 'Board' ? <BoardIcon /> : item.icon}
                  </span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="sidebar-account">
          <NavLink
            to="/user"
            className={({ isActive }) =>
              `sidebar-account-link${isActive ? ' sidebar-account-link--active' : ''}`
            }
            aria-label={`Profile: ${profileName}`}
          >
            <span className="sidebar-avatar" aria-hidden="true">{avatarLetter}</span>
            <span className="sidebar-account-copy">
              <span className="sidebar-account-name">{profileName}</span>
              <span className="sidebar-account-role">View profile</span>
            </span>
          </NavLink>
          <button type="button" className="sidebar-logout" onClick={logout} aria-label="Logout">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M10 17l1.4-1.4L9.8 14H20v-2H9.8l1.6-1.6L10 9l-4 4 4 4zm-5 4h8v-2H5V5h8V3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2z" />
            </svg>
          </button>
        </div>
      </aside>

      <div className="main-layout-workspace">
        {isProjectPage && <Subbar {...subbar} title={project?.name ?? subbar.title} />}
        <main className="main-layout-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
