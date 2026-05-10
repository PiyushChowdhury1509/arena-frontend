import { useAuthStore } from '../store/auth.store';
import { SystemRole } from '../constants/enums';

export const useIsAdmin = (): boolean => {
  const role = useAuthStore((s) => s.user?.role);
  return role === SystemRole.ADMIN;
};
