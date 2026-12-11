import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './App.css';
import { HEADER_NAV_ITEMS } from './data/navigation';
import { SUBBAR_DATA } from './data/subbar';
import { MainLayout } from './layouts';
import { HomePage, LoginPage, NotFoundPage, ProjectsPage } from './pages';
import { TasksProvider } from './context';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <TasksProvider>
              <MainLayout navItems={HEADER_NAV_ITEMS} subbar={SUBBAR_DATA} />
            </TasksProvider>
          }
        >
          <Route path="/" element={<Navigate to="/projects" replace />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:projectId" element={<HomePage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
