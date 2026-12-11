import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context';

export const ProtectedRoute = () => {
  const { isAuth } = useAuth();
  return isAuth ? <Outlet /> : <Navigate to="/login" replace />;
};

export const PublicRoute = () => {
  const { isAuth } = useAuth();
  return isAuth ? <Navigate to="/projects" replace /> : <Outlet />;
};
