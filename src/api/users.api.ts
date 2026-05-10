import { api } from './client';
import type { User } from '../types';

export const usersApi = {
  me: async () => {
    const res = await api.get<User>('/users/me');
    return res.data;
  },
  updateMe: async (data: { name?: string; avatarUrl?: string }) => {
    const res = await api.patch<User>('/users/me', data);
    return res.data;
  },
  list: async () => {
    const res = await api.get<User[]>('/users');
    return res.data;
  },
  findOne: async (id: string) => {
    const res = await api.get<User>(`/users/${id}`);
    return res.data;
  },
};
