import { Navigate, Outlet } from 'react-router-dom';
import { useIsAdmin } from '../hooks/useIsAdmin';
import { useAuthStore } from '../store/auth.store';
import { PageSpinner } from '../components/Spinner';

export const AdminRoute = () => {
  const initialized = useAuthStore((s) => s.initialized);
  const isAdmin = useIsAdmin();
  if (!initialized) return <PageSpinner />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return <Outlet />;
};
