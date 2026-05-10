import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../utils/cn';
import {
  TaskPriority,
  TaskPriorityLabel,
  TaskStatus,
  TaskStatusLabel,
  ProjectRole,
  ProjectRoleLabel,
} from '../constants/enums';

type Tone = 'slate' | 'blue' | 'green' | 'amber' | 'rose' | 'indigo' | 'violet';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  children: ReactNode;
}

const tones: Record<Tone, string> = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
};

export const Badge = ({
  tone = 'slate',
  className,
  children,
  ...rest
}: BadgeProps) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
      tones[tone],
      className,
    )}
    {...rest}
  >
    {children}
  </span>
);

const statusToTone: Record<TaskStatus, Tone> = {
  [TaskStatus.TODO]: 'slate',
  [TaskStatus.IN_PROGRESS]: 'blue',
  [TaskStatus.IN_REVIEW]: 'amber',
  [TaskStatus.DONE]: 'green',
  [TaskStatus.CANCELLED]: 'rose',
};

export const StatusBadge = ({ status }: { status: TaskStatus }) => (
  <Badge tone={statusToTone[status]}>{TaskStatusLabel[status]}</Badge>
);

const priorityToTone: Record<TaskPriority, Tone> = {
  [TaskPriority.LOW]: 'slate',
  [TaskPriority.MEDIUM]: 'blue',
  [TaskPriority.HIGH]: 'amber',
  [TaskPriority.URGENT]: 'rose',
};

export const PriorityBadge = ({ priority }: { priority: TaskPriority }) => (
  <Badge tone={priorityToTone[priority]}>{TaskPriorityLabel[priority]}</Badge>
);

const roleToTone: Record<ProjectRole, Tone> = {
  [ProjectRole.OWNER]: 'indigo',
  [ProjectRole.MANAGER]: 'violet',
  [ProjectRole.MEMBER]: 'blue',
  [ProjectRole.VIEWER]: 'slate',
};

export const RoleBadge = ({ role }: { role: ProjectRole }) => (
  <Badge tone={roleToTone[role]}>{ProjectRoleLabel[role]}</Badge>
);
