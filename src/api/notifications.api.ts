import { api } from './client';
import type { NotificationItem, PaginatedResult } from '../types';

export const notificationsApi = {
  list: async (params: { page?: number; limit?: number; unreadOnly?: boolean } = {}) => {
    const res = await api.get<PaginatedResult<NotificationItem>>('/notifications', {
      params,
    });
    return res.data;
  },
  unreadCount: async () => {
    const res = await api.get<{ count: number }>('/notifications/unread-count');
    return res.data;
  },
  markAsRead: async (id: string) => {
    const res = await api.patch<NotificationItem>(`/notifications/${id}/read`);
    return res.data;
  },
  markAllAsRead: async () => {
    const res = await api.patch<{ modified: number }>('/notifications/read-all');
    return res.data;
  },
};
