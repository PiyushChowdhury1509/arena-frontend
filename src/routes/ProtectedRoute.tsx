import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store';
import { PageSpinner } from '../components/Spinner';

export const ProtectedRoute = () => {
  const { token, user, initialized } = useAuthStore();
  const location = useLocation();

  if (!initialized) return <PageSpinner />;
  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
};

export const PublicOnlyRoute = () => {
  const { token, initialized } = useAuthStore();
  if (!initialized) return <PageSpinner />;
  if (token) return <Navigate to="/" replace />;
  return <Outlet />;
};
