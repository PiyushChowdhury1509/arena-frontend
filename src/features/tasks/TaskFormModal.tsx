import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Modal } from '../../components/Modal';
import { Input } from '../../components/Input';
import { Textarea } from '../../components/Textarea';
import { Select } from '../../components/Select';
import { Button } from '../../components/Button';
import {
  TaskPriority,
  TaskPriorityLabel,
  TaskStatus,
  TaskStatusLabel,
} from '../../constants/enums';
import { tasksApi } from '../../api/tasks.api';
import { projectsApi } from '../../api/projects.api';
import { extractError } from '../../api/client';
import type { Project, ProjectMember, Task } from '../../types';

const schema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(5000).optional().or(z.literal('')),
  projectId: z.string().min(1, 'Pick a project'),
  assigneeId: z.string().optional().or(z.literal('')),
  status: z.enum([
    TaskStatus.TODO,
    TaskStatus.IN_PROGRESS,
    TaskStatus.IN_REVIEW,
    TaskStatus.DONE,
    TaskStatus.CANCELLED,
  ]),
  priority: z.enum([
    TaskPriority.LOW,
    TaskPriority.MEDIUM,
    TaskPriority.HIGH,
    TaskPriority.URGENT,
  ]),
  dueDate: z.string().optional().or(z.literal('')),
  tagsRaw: z.string().optional().or(z.literal('')),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultProjectId?: string;
  projects?: Project[];
  members?: ProjectMember[];
  onSuccess: (task: Task) => void;
}

const toDateInput = (v?: string | null) =>
  v ? new Date(v).toISOString().slice(0, 10) : '';

export const TaskFormModal = ({
  open,
  onClose,
  task,
  defaultProjectId,
  projects: initialProjects,
  members: initialMembers,
  onSuccess,
}: Props) => {
  const isEdit = !!task;
  const [projects, setProjects] = useState<Project[]>(initialProjects ?? []);
  const [members, setMembers] = useState<ProjectMember[]>(initialMembers ?? []);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      projectId: defaultProjectId ?? '',
      assigneeId: '',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      dueDate: '',
      tagsRaw: '',
    },
  });

  const selectedProject = watch('projectId');

  useEffect(() => {
    if (!open) return;
    if (!initialProjects) {
      projectsApi.list().then(setProjects).catch(() => undefined);
    }
  }, [open, initialProjects]);

  useEffect(() => {
    if (!open) return;
    const taskProjectId =
      task && typeof task.project === 'object' ? task.project._id : (task?.project as string);
    const initialId = task ? taskProjectId : defaultProjectId ?? '';
    const taskAssigneeId =
      task && typeof task.assignee === 'object'
        ? task.assignee?._id ?? ''
        : (task?.assignee as string) ?? '';
    reset({
      title: task?.title ?? '',
      description: task?.description ?? '',
      projectId: initialId,
      assigneeId: taskAssigneeId,
      status: task?.status ?? TaskStatus.TODO,
      priority: task?.priority ?? TaskPriority.MEDIUM,
      dueDate: toDateInput(task?.dueDate),
      tagsRaw: (task?.tags ?? []).join(', '),
    });
  }, [open, task, defaultProjectId, reset]);

  useEffect(() => {
    if (!open || !selectedProject || initialMembers) return;
    projectsApi
      .listMembers(selectedProject)
      .then(setMembers)
      .catch(() => setMembers([]));
  }, [open, selectedProject, initialMembers]);

  const memberOptions = useMemo(() => {
    return members.map((m) => ({ value: m.user._id, label: m.user.name }));
  }, [members]);

  const onSubmit = async (values: FormValues) => {
    try {
      const tags = (values.tagsRaw ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const payload = {
        title: values.title,
        description: values.description || undefined,
        priority: values.priority,
        status: values.status,
        dueDate: values.dueDate ? new Date(values.dueDate).toISOString() : undefined,
        assigneeId: values.assigneeId || undefined,
        tags,
      };
      const result = task
        ? await tasksApi.update(task._id, payload)
        : await tasksApi.create({ ...payload, projectId: values.projectId });
      toast.success(isEdit ? 'Task updated' : 'Task created');
      onSuccess(result);
      onClose();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'New task'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit(onSubmit)}
            loading={isSubmitting}
            disabled={!selectedProject}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Title"
          placeholder="What needs to be done?"
          error={errors.title?.message}
          {...register('title')}
        />
        <Textarea
          label="Description"
          rows={3}
          placeholder="Add details, acceptance criteria…"
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Project *"
            disabled={isEdit}
            error={errors.projectId?.message}
            value={selectedProject}
            onChange={(e) => setValue('projectId', e.target.value, { shouldValidate: true })}
          >
            <option value="">Select a project…</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select
            label="Assignee"
            error={errors.assigneeId?.message}
            {...register('assigneeId')}
          >
            <option value="">Unassigned</option>
            {memberOptions.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Status" error={errors.status?.message} {...register('status')}>
            {Object.values(TaskStatus).map((s) => (
              <option key={s} value={s}>
                {TaskStatusLabel[s]}
              </option>
            ))}
          </Select>
          <Select label="Priority" error={errors.priority?.message} {...register('priority')}>
            {Object.values(TaskPriority).map((p) => (
              <option key={p} value={p}>
                {TaskPriorityLabel[p]}
              </option>
            ))}
          </Select>
          <Input
            type="date"
            label="Due date"
            error={errors.dueDate?.message}
            {...register('dueDate')}
          />
        </div>
        <Input
          label="Tags"
          placeholder="comma-separated, e.g. backend, urgent"
          error={errors.tagsRaw?.message}
          {...register('tagsRaw')}
        />
        {!projects.length && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            You don't have any projects yet — ask an admin to add you to one
            before creating tasks.
          </p>
        )}
      </form>
    </Modal>
  );
};
