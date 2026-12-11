import { Outlet, useMatch, useNavigate } from 'react-router';
import './MainLayout.css';
import { authApi } from '../api/authApi';
import { Header, HeaderNavItem, Subbar, SubbarProps } from '../components';
import { useTasks } from '../context';

export interface MainLayoutProps {
  navItems: HeaderNavItem[];
  subbar: SubbarProps;
}

export const MainLayout = ({ navItems, subbar }: MainLayoutProps) => {
  const { project } = useTasks();
  const navigate = useNavigate();
  const isProjectPage = Boolean(useMatch('/projects/:projectId'));

  const handleLogout = async () => {
    try {
      await authApi.signOut();
    } finally {
      navigate('/login');
    }
  };

  return (
    <div className="main-layout">
      <Header items={navItems} onLogout={handleLogout} />
      {isProjectPage && <Subbar {...subbar} title={project?.name ?? subbar.title} />}
      <main className="main-layout-content">
        <Outlet />
      </main>
    </div>
  );
};
