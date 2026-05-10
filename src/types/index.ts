import type {
  ActivityAction,
  NotificationType,
  ProjectRole,
  ProjectStatus,
  SystemRole,
  TaskPriority,
  TaskStatus,
} from '../constants/enums';

export interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: SystemRole;
  avatarUrl?: string | null;
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: SystemRole;
  };
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  owner: string | UserRef;
  status: ProjectStatus;
  startDate?: string | null;
  endDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserRef {
  _id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

export interface ProjectMember {
  _id: string;
  project: string;
  user: UserRef;
  role: ProjectRole;
  createdAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  project: string | { _id: string; name: string };
  createdBy: string | UserRef;
  assignee: UserRef | null | string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  tags: string[];
  estimatedMinutes: number;
  workedMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface NotificationItem {
  _id: string;
  recipient: string;
  actor?: UserRef | null;
  type: NotificationType;
  message: string;
  project?: { _id: string; name: string } | null;
  task?: { _id: string; title: string } | null;
  read: boolean;
  createdAt: string;
}

export interface ActivityItem {
  _id: string;
  actor: UserRef;
  action: ActivityAction;
  entityType: string;
  entityId: string;
  project?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface DashboardOverview {
  projects: number;
  tasks: number;
  openTasks: number;
  myOpenTasks: number;
  myOverdueTasks: number;
}

export interface DashboardStats {
  totalAssigned: number;
  overdue: number;
  completedThisWeek: number;
  byStatus: Record<TaskStatus, number>;
}

export interface ProjectProgress {
  total: number;
  completed: number;
  completionPercent: number;
  byStatus: Record<TaskStatus, number>;
  byPriority: Array<{ _id: TaskPriority; count: number }>;
  byAssignee: Array<{
    _id: string;
    count: number;
    user: { _id: string; name: string; email: string; avatarUrl?: string | null };
  }>;
}
