import { Outlet, useMatch } from 'react-router';
import './MainLayout.css';
import { Header, HeaderNavItem, Subbar, SubbarProps } from '../components';
import { useTasks } from '../context';

export interface MainLayoutProps {
  navItems: HeaderNavItem[];
  subbar: SubbarProps;
}

export const MainLayout = ({ navItems, subbar }: MainLayoutProps) => {
  const { project } = useTasks();
  const isProjectPage = Boolean(useMatch('/projects/:projectId'));

  return (
    <div className="main-layout">
      <Header items={navItems} />
      {isProjectPage && <Subbar {...subbar} title={project?.name ?? subbar.title} />}
      <main className="main-layout-content">
        <Outlet />
      </main>
    </div>
  );
};
