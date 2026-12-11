import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context';

export const ProtectedRoute = () => {
  const { isAuth, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <p className="app-status">Auth check...</p>;
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export const PublicRoute = () => {
  const { isAuth, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <p className="app-status">Auth check ...</p>;
  }

  if (isAuth) {
    return <Navigate to="/projects" replace />;
  }

  return <Outlet />;
};
