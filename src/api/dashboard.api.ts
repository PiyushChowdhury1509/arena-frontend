import { api } from './client';
import type {
  DashboardOverview,
  DashboardStats,
  ProjectProgress,
  Task,
  User,
} from '../types';

export const dashboardApi = {
  overview: async () => {
    const res = await api.get<DashboardOverview>('/dashboard/overview');
    return res.data;
  },
  myTasks: async () => {
    const res = await api.get<Task[]>('/dashboard/my-tasks');
    return res.data;
  },
  overdue: async () => {
    const res = await api.get<Task[]>('/dashboard/overdue');
    return res.data;
  },
  stats: async () => {
    const res = await api.get<DashboardStats>('/dashboard/stats');
    return res.data;
  },
  projectProgress: async (projectId: string) => {
    const res = await api.get<ProjectProgress>(
      `/dashboard/project/${projectId}/progress`,
    );
    return res.data;
  },
  completionByDay: async () => {
    const res = await api.get<
      Array<{ date: string; completed: number; created: number }>
    >('/dashboard/completion-by-day');
    return res.data;
  },
  team: async () => {
    const res = await api.get<User[]>('/dashboard/team');
    return res.data;
  },
  userStats: async (userId: string) => {
    const res = await api.get<DashboardStats>(`/dashboard/user/${userId}/stats`);
    return res.data;
  },
  userTasks: async (userId: string) => {
    const res = await api.get<Task[]>(`/dashboard/user/${userId}/my-tasks`);
    return res.data;
  },
  userOverdue: async (userId: string) => {
    const res = await api.get<Task[]>(`/dashboard/user/${userId}/overdue`);
    return res.data;
  },
};
