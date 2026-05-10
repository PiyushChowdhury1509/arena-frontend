import { api } from './client';
import type { PaginatedResult, Task } from '../types';
import type { TaskPriority, TaskStatus } from '../constants/enums';

export interface CreateTaskInput {
  title: string;
  description?: string;
  projectId: string;
  assigneeId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  tags?: string[];
  estimatedMinutes?: number;
  workedMinutes?: number;
}

export type UpdateTaskInput = Partial<Omit<CreateTaskInput, 'projectId'>>;

export interface RecordTimeInput {
  estimatedMinutes?: number;
  workedMinutes?: number;
}

export interface TaskFilter {
  page?: number;
  limit?: number;
  projectId?: string;
  assigneeId?: string;
  status?: TaskStatus | TaskStatus[];
  priority?: TaskPriority | TaskPriority[];
  dueBefore?: string;
  dueAfter?: string;
  search?: string;
  tags?: string[];
  sortBy?: 'createdAt' | 'updatedAt' | 'dueDate' | 'priority';
  sortOrder?: 'asc' | 'desc';
}

export const tasksApi = {
  list: async (filter: TaskFilter = {}) => {
    const res = await api.get<PaginatedResult<Task>>('/tasks', { params: filter });
    return res.data;
  },
  findOne: async (id: string) => {
    const res = await api.get<Task>(`/tasks/${id}`);
    return res.data;
  },
  create: async (data: CreateTaskInput) => {
    const res = await api.post<Task>('/tasks', data);
    return res.data;
  },
  update: async (id: string, data: UpdateTaskInput) => {
    const res = await api.patch<Task>(`/tasks/${id}`, data);
    return res.data;
  },
  assign: async (id: string, assigneeId: string | null) => {
    const res = await api.patch<Task>(`/tasks/${id}/assign`, {
      assigneeId: assigneeId ?? undefined,
    });
    return res.data;
  },
  changeStatus: async (id: string, status: TaskStatus) => {
    const res = await api.patch<Task>(`/tasks/${id}/status`, { status });
    return res.data;
  },
  recordTime: async (id: string, data: RecordTimeInput) => {
    const res = await api.patch<Task>(`/tasks/${id}/time`, data);
    return res.data;
  },
  remove: async (id: string) => {
    const res = await api.delete<{ deleted: true }>(`/tasks/${id}`);
    return res.data;
  },
};
