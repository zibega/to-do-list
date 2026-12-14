import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import './App.css';
import { HEADER_NAV_ITEMS } from './data/navigation';
import { SUBBAR_DATA } from './data/subbar';
import { AuthLayout, MainLayout } from './layouts';
import { HomePage, LoginPage, NotFoundPage, ProjectsPage, UserPage } from './pages';
import { AuthProvider, TasksProvider } from './context';
import { ProtectedRoute, PublicRoute } from './routes/AuthRoutes';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute />}>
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
              <Route path="/user" element={<UserPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
