import { Link } from 'react-router-dom';
import { Calendar } from 'lucide-react';
import type { Task } from '../../types';
import { Avatar } from '../../components/Avatar';
import { PriorityBadge, StatusBadge } from '../../components/Badge';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

const isOverdue = (task: Task): boolean => {
  if (!task.dueDate || task.status === 'done' || task.status === 'cancelled') {
    return false;
  }
  return new Date(task.dueDate).getTime() < Date.now();
};

interface Props {
  task: Task;
}

export const TaskRow = ({ task }: Props) => {
  const overdue = isOverdue(task);
  const projectName =
    typeof task.project === 'object' ? task.project.name : null;
  const assignee = typeof task.assignee === 'object' ? task.assignee : null;

  return (
    <Link
      to={`/tasks/${task._id}`}
      className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-200 hover:bg-brand-50/30"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="truncate text-sm font-medium text-slate-900 group-hover:text-brand-700">
            {task.title}
          </h4>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          {projectName && (
            <span className="font-medium text-slate-600">{projectName}</span>
          )}
          {task.dueDate && (
            <span
              className={cn(
                'inline-flex items-center gap-1',
                overdue && 'font-medium text-rose-600',
              )}
            >
              <Calendar className="size-3.5" />
              {formatDate(task.dueDate)}
              {overdue && ' · overdue'}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <PriorityBadge priority={task.priority} />
        <StatusBadge status={task.status} />
        {assignee ? (
          <Avatar name={assignee.name} src={assignee.avatarUrl} />
        ) : (
          <span className="text-xs text-slate-400">Unassigned</span>
        )}
      </div>
    </Link>
  );
};
