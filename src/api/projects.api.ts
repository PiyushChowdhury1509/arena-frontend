import { api } from './client';
import type { Project, ProjectMember, User } from '../types';
import type { ProjectRole, ProjectStatus } from '../constants/enums';

export interface CreateProjectInput {
  name: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: string;
  endDate?: string;
}

export type UpdateProjectInput = Partial<CreateProjectInput>;

export const projectsApi = {
  list: async () => {
    const res = await api.get<Project[]>('/projects');
    return res.data;
  },
  findOne: async (id: string) => {
    const res = await api.get<Project>(`/projects/${id}`);
    return res.data;
  },
  create: async (data: CreateProjectInput) => {
    const res = await api.post<Project>('/projects', data);
    return res.data;
  },
  update: async (id: string, data: UpdateProjectInput) => {
    const res = await api.patch<Project>(`/projects/${id}`, data);
    return res.data;
  },
  remove: async (id: string) => {
    const res = await api.delete<{ deleted: true }>(`/projects/${id}`);
    return res.data;
  },
  // Members
  listMembers: async (projectId: string) => {
    const res = await api.get<ProjectMember[]>(`/projects/${projectId}/members`);
    return res.data;
  },
  listAvailableMembers: async (projectId: string) => {
    const res = await api.get<User[]>(`/projects/${projectId}/members/available`);
    return res.data;
  },
  addMember: async (projectId: string, userId: string, role?: ProjectRole) => {
    const res = await api.post<ProjectMember>(`/projects/${projectId}/members`, {
      userId,
      role,
    });
    return res.data;
  },
  updateMemberRole: async (projectId: string, userId: string, role: ProjectRole) => {
    const res = await api.patch<ProjectMember>(
      `/projects/${projectId}/members/${userId}`,
      { role },
    );
    return res.data;
  },
  removeMember: async (projectId: string, userId: string) => {
    const res = await api.delete<{ removed: true }>(
      `/projects/${projectId}/members/${userId}`,
    );
    return res.data;
  },
};
