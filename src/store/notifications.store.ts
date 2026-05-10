import { create } from 'zustand';
import { notificationsApi } from '../api/notifications.api';

interface NotificationsState {
  unread: number;
  loaded: boolean;
  refresh: () => Promise<void>;
  decrement: (count?: number) => void;
  reset: () => void;
}

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  unread: 0,
  loaded: false,
  refresh: async () => {
    try {
      const { count } = await notificationsApi.unreadCount();
      set({ unread: count, loaded: true });
    } catch {
      /* silent */
    }
  },
  decrement: (count = 1) =>
    set({ unread: Math.max(0, get().unread - count) }),
  reset: () => set({ unread: 0, loaded: false }),
}));
