export const TaskStatus = {
  TODO: 'todo',
  IN_PROGRESS: 'in_progress',
  IN_REVIEW: 'in_review',
  DONE: 'done',
  CANCELLED: 'cancelled',
} as const;
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];

export const TaskStatusLabel: Record<TaskStatus, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
  cancelled: 'Cancelled',
};

export const TaskPriority = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;
export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export const TaskPriorityLabel: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent',
};

export const ProjectRole = {
  OWNER: 'owner',
  MANAGER: 'manager',
  MEMBER: 'member',
  VIEWER: 'viewer',
} as const;
export type ProjectRole = (typeof ProjectRole)[keyof typeof ProjectRole];

export const ProjectRoleLabel: Record<ProjectRole, string> = {
  owner: 'Owner',
  manager: 'Manager',
  member: 'Member',
  viewer: 'Viewer',
};

export const SystemRole = {
  USER: 'user',
  ADMIN: 'admin',
} as const;
export type SystemRole = (typeof SystemRole)[keyof typeof SystemRole];

export const ProjectStatus = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
  COMPLETED: 'completed',
} as const;
export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

export const NotificationType = {
  TASK_ASSIGNED: 'task_assigned',
  TASK_COMPLETED: 'task_completed',
  PROJECT_INVITE: 'project_invite',
  TASK_UPDATED: 'task_updated',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export const ActivityAction = {
  USER_REGISTERED: 'user.registered',
  PROJECT_CREATED: 'project.created',
  PROJECT_UPDATED: 'project.updated',
  PROJECT_DELETED: 'project.deleted',
  MEMBER_ADDED: 'member.added',
  MEMBER_REMOVED: 'member.removed',
  MEMBER_ROLE_UPDATED: 'member.role_updated',
  TASK_CREATED: 'task.created',
  TASK_UPDATED: 'task.updated',
  TASK_ASSIGNED: 'task.assigned',
  TASK_STATUS_CHANGED: 'task.status_changed',
  TASK_DELETED: 'task.deleted',
} as const;
export type ActivityAction = (typeof ActivityAction)[keyof typeof ActivityAction];

export const ActivityActionLabel: Record<ActivityAction, string> = {
  'user.registered': 'joined',
  'project.created': 'created the project',
  'project.updated': 'updated the project',
  'project.deleted': 'deleted the project',
  'member.added': 'added a member',
  'member.removed': 'removed a member',
  'member.role_updated': 'updated a member role',
  'task.created': 'created a task',
  'task.updated': 'updated a task',
  'task.assigned': 'assigned a task',
  'task.status_changed': 'changed task status',
  'task.deleted': 'deleted a task',
};
