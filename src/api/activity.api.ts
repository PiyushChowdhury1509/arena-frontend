import { api } from './client';
import type { ActivityItem, PaginatedResult } from '../types';

export const activityApi = {
  myActivity: async (params: { page?: number; limit?: number } = {}) => {
    const res = await api.get<PaginatedResult<ActivityItem>>('/activity/me', {
      params,
    });
    return res.data;
  },
  forProject: async (projectId: string, params: { page?: number; limit?: number } = {}) => {
    const res = await api.get<PaginatedResult<ActivityItem>>(
      `/activity/project/${projectId}`,
      { params },
    );
    return res.data;
  },
};
