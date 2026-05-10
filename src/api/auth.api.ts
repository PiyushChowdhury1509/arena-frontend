import { api } from './client';
import type { AuthResponse, User } from '../types';
import type { SystemRole } from '../constants/enums';

export const authApi = {
  signup: async (data: {
    name: string;
    email: string;
    password: string;
    role?: SystemRole;
  }) => {
    const res = await api.post<AuthResponse>('/auth/signup', data);
    return res.data;
  },
  login: async (data: { email: string; password: string }) => {
    const res = await api.post<AuthResponse>('/auth/login', data);
    return res.data;
  },
  me: async () => {
    const res = await api.get<User>('/auth/me');
    return res.data;
  },
};
