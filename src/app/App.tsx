import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { setUnauthorizedHandler } from '../api/client';
import { AppRoutes } from '../routes/AppRoutes';
import { useAuthStore } from '../store/auth.store';
import { useNotificationsStore } from '../store/notifications.store';

export const App = () => {
  const init = useAuthStore((s) => s.init);
  const logout = useAuthStore((s) => s.logout);
  const resetNotifications = useNotificationsStore((s) => s.reset);
  const navigate = useNavigate();

  useEffect(() => {
    init();
  }, [init]);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
      resetNotifications();
      navigate('/login', { replace: true });
    });
  }, [logout, navigate, resetNotifications]);

  return <AppRoutes />;
};
