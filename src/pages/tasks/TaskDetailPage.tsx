import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit,
  Hourglass,
  Tag,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { tasksApi } from '../../api/tasks.api';
import { projectsApi } from '../../api/projects.api';
import { extractError } from '../../api/client';
import { Avatar } from '../../components/Avatar';
import { Badge, PriorityBadge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/Card';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Input } from '../../components/Input';
import { PageSpinner } from '../../components/Spinner';
import { Select } from '../../components/Select';
import { StatusEditor } from '../../features/tasks/StatusEditor';
import { TaskFormModal } from '../../features/tasks/TaskFormModal';
import { useAuthStore } from '../../store/auth.store';
import { ProjectRole, TaskStatus } from '../../constants/enums';
import type { ProjectMember, Task, UserRef } from '../../types';
import { formatDate, formatRelative } from '../../utils/format';

const isOverdue = (task: Task | null): boolean => {
  if (!task || !task.dueDate || task.status === 'done' || task.status === 'cancelled')
    return false;
  return new Date(task.dueDate).getTime() < Date.now();
};

const formatMinutes = (mins: number): string => {
  if (!mins) return '0h';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
};

export const TaskDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);
  const [task, setTask] = useState<Task | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const projectId = useMemo(() => {
    if (!task) return null;
    return typeof task.project === 'object' ? task.project._id : task.project;
  }, [task]);

  const loadTask = () => tasksApi.findOne(id!).then(setTask);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    loadTask().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!projectId) return;
    projectsApi.listMembers(projectId).then(setMembers).catch(() => undefined);
  }, [projectId]);

  const myMembership = members.find((m) => m.user._id === me?._id);
  const canManage =
    myMembership?.role === ProjectRole.OWNER ||
    myMembership?.role === ProjectRole.MANAGER;
  const isAssignee =
    task &&
    typeof task.assignee === 'object' &&
    task.assignee?._id === me?._id;

  if (loading) return <PageSpinner />;
  if (!task) return <p>Task not found.</p>;

  const overdue = isOverdue(task);
  const assignee =
    typeof task.assignee === 'object' ? (task.assignee as UserRef | null) : null;
  const creator =
    typeof task.createdBy === 'object' ? (task.createdBy as UserRef) : null;
  const project = typeof task.project === 'object' ? task.project : null;

  const changeStatus = async (status: TaskStatus) => {
    if (
      task.status === TaskStatus.TODO &&
      status !== TaskStatus.TODO &&
      status !== TaskStatus.CANCELLED &&
      ((task.estimatedMinutes ?? 0) <= 0 || (task.workedMinutes ?? 0) <= 0)
    ) {
      toast.error(
        'Set estimated time and worked time before moving out of To Do',
      );
      return;
    }
    try {
      const updated = await tasksApi.changeStatus(task._id, status);
      setTask(updated);
      toast.success('Status updated');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const changeAssignee = async (assigneeId: string) => {
    try {
      const updated = await tasksApi.assign(task._id, assigneeId || null);
      setTask(updated);
      toast.success(assigneeId ? 'Assigned' : 'Unassigned');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/tasks"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft className="size-4" /> Back to tasks
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <CardBody className="space-y-4 p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-2xl font-semibold text-slate-900">
                  {task.title}
                </h1>
                {project && (
                  <Link
                    to={`/projects/${project._id}`}
                    className="mt-1 inline-block text-sm font-medium text-brand-600 hover:text-brand-700"
                  >
                    {project.name}
                  </Link>
                )}
              </div>
              {canManage && (
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Edit className="size-4" />}
                    onClick={() => setEditOpen(true)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    leftIcon={<Trash2 className="size-4" />}
                    onClick={() => setDeleteOpen(true)}
                  >
                    Delete
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <StatusEditor
                status={task.status}
                editable={!!(canManage || isAssignee)}
                onChange={changeStatus}
              />
              <PriorityBadge priority={task.priority} />
              {overdue && <Badge tone="rose">Overdue</Badge>}
              {task.tags.map((t) => (
                <Badge key={t} tone="slate">
                  <Tag className="mr-1 size-3" />
                  {t}
                </Badge>
              ))}
            </div>

            <div className="prose prose-sm max-w-none whitespace-pre-wrap text-slate-700">
              {task.description || (
                <span className="text-slate-400">No description.</span>
              )}
            </div>

            {isAssignee && task.status === TaskStatus.TODO && (
              <TimeRecordingPanel
                task={task}
                onUpdated={(t) => setTask(t)}
              />
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4 text-sm">
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Status
              </p>
              <StatusEditor
                status={task.status}
                editable={!!(canManage || isAssignee)}
                onChange={changeStatus}
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Assignee
              </p>
              {canManage ? (
                <Select
                  value={assignee?._id ?? ''}
                  onChange={(e) => changeAssignee(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.user._id} value={m.user._id}>
                      {m.user.name}
                    </option>
                  ))}
                </Select>
              ) : assignee ? (
                <span className="inline-flex items-center gap-2">
                  <Avatar name={assignee.name} src={assignee.avatarUrl} />
                  <span className="text-sm text-slate-700">{assignee.name}</span>
                </span>
              ) : (
                <span className="text-slate-400">Unassigned</span>
              )}
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Due date
              </p>
              <p className={overdue ? 'text-rose-600' : 'text-slate-700'}>
                <Calendar className="mr-1 inline size-4" />
                {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Estimated
                </p>
                <p className="inline-flex items-center gap-1 text-slate-700">
                  <Hourglass className="size-4 text-slate-400" />
                  {formatMinutes(task.estimatedMinutes ?? 0)}
                </p>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Worked
                </p>
                <p className="inline-flex items-center gap-1 text-slate-700">
                  <Clock className="size-4 text-slate-400" />
                  {formatMinutes(task.workedMinutes ?? 0)}
                </p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                Created
              </p>
              <p className="text-slate-700">
                {creator && (
                  <span className="inline-flex items-center gap-2">
                    <UserIcon className="size-4 text-slate-400" />
                    {creator.name}
                  </span>
                )}{' '}
                · {formatRelative(task.createdAt)}
              </p>
            </div>

            {task.completedAt && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-500">
                  Completed
                </p>
                <p className="text-emerald-700">
                  {formatRelative(task.completedAt)}
                </p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <TaskFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        task={task}
        members={members}
        onSuccess={(t) => {
          setTask(t);
          setEditOpen(false);
        }}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await tasksApi.remove(task._id);
            toast.success('Task deleted');
            navigate('/tasks', { replace: true });
          } catch (err) {
            toast.error(extractError(err));
          }
        }}
        title="Delete task?"
        description="This permanently removes the task."
        confirmLabel="Delete"
        destructive
      />
    </div>
  );
};

const timeSchema = z.object({
  estimatedHours: z.number().min(0).max(1000),
  estimatedMins: z.number().min(0).max(59),
  workedHours: z.number().min(0).max(1000),
  workedMins: z.number().min(0).max(59),
});
type TimeForm = z.infer<typeof timeSchema>;

const TimeRecordingPanel = ({
  task,
  onUpdated,
}: {
  task: Task;
  onUpdated: (t: Task) => void;
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<TimeForm>({
    resolver: zodResolver(timeSchema),
    defaultValues: {
      estimatedHours: Math.floor((task.estimatedMinutes ?? 0) / 60),
      estimatedMins: (task.estimatedMinutes ?? 0) % 60,
      workedHours: Math.floor((task.workedMinutes ?? 0) / 60),
      workedMins: (task.workedMinutes ?? 0) % 60,
    },
  });

  useEffect(() => {
    reset({
      estimatedHours: Math.floor((task.estimatedMinutes ?? 0) / 60),
      estimatedMins: (task.estimatedMinutes ?? 0) % 60,
      workedHours: Math.floor((task.workedMinutes ?? 0) / 60),
      workedMins: (task.workedMinutes ?? 0) % 60,
    });
  }, [task, reset]);

  const onSubmit = async (values: TimeForm) => {
    const estimatedMinutes =
      Math.max(0, values.estimatedHours * 60 + values.estimatedMins);
    const workedMinutes =
      Math.max(0, values.workedHours * 60 + values.workedMins);
    try {
      const updated = await tasksApi.recordTime(task._id, {
        estimatedMinutes,
        workedMinutes,
      });
      onUpdated(updated);
      toast.success('Time updated');
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  const needsTime =
    task.status === TaskStatus.TODO &&
    ((task.estimatedMinutes ?? 0) === 0 ||
      (task.workedMinutes ?? 0) === 0);

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`rounded-xl border p-4 ${
        needsTime ? 'border-amber-200 bg-amber-50/50' : 'border-slate-200 bg-slate-50/50'
      }`}
    >
      <div className="mb-3 flex items-start gap-2">
        <Clock className="mt-0.5 size-4 text-slate-500" />
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Log your time
          </p>
          <p className="text-xs text-slate-500">
            Set estimated and worked time. Once you move this task out of To
            Do, time can no longer be edited.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Estimated
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              label="Hours"
              error={errors.estimatedHours?.message}
              placeholder="0"
              {...register('estimatedHours', { valueAsNumber: true })}
            />
            <Input
              type="number"
              min={0}
              max={59}
              label="Minutes"
              error={errors.estimatedMins?.message}
              placeholder="0"
              {...register('estimatedMins', { valueAsNumber: true })}
            />
          </div>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="text-xs font-medium uppercase tracking-wider text-slate-500">
            Worked
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="number"
              min={0}
              label="Hours"
              error={errors.workedHours?.message}
              placeholder="0"
              {...register('workedHours', { valueAsNumber: true })}
            />
            <Input
              type="number"
              min={0}
              max={59}
              label="Minutes"
              error={errors.workedMins?.message}
              placeholder="0"
              {...register('workedMins', { valueAsNumber: true })}
            />
          </div>
        </fieldset>
      </div>
      <div className="mt-3 flex justify-end">
        <Button type="submit" size="sm" loading={isSubmitting}>
          Save time
        </Button>
      </div>
    </form>
  );
};
