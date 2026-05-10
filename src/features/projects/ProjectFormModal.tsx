import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Modal } from '../../components/Modal';
import { Input } from '../../components/Input';
import { Textarea } from '../../components/Textarea';
import { Select } from '../../components/Select';
import { Button } from '../../components/Button';
import { ProjectStatus } from '../../constants/enums';
import { projectsApi } from '../../api/projects.api';
import { extractError } from '../../api/client';
import type { Project } from '../../types';

const schema = z.object({
  name: z.string().min(2, 'At least 2 characters').max(120),
  description: z.string().max(2000).optional().or(z.literal('')),
  status: z.enum([
    ProjectStatus.ACTIVE,
    ProjectStatus.ARCHIVED,
    ProjectStatus.COMPLETED,
  ]),
  startDate: z.string().optional().or(z.literal('')),
  endDate: z.string().optional().or(z.literal('')),
});
type FormValues = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
  project?: Project | null;
  onSuccess: (project: Project) => void;
}

const toDateInput = (v?: string | null) =>
  v ? new Date(v).toISOString().slice(0, 10) : '';

export const ProjectFormModal = ({ open, onClose, project, onSuccess }: Props) => {
  const isEdit = !!project;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      description: '',
      status: ProjectStatus.ACTIVE,
      startDate: '',
      endDate: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: project?.name ?? '',
        description: project?.description ?? '',
        status: project?.status ?? ProjectStatus.ACTIVE,
        startDate: toDateInput(project?.startDate),
        endDate: toDateInput(project?.endDate),
      });
    }
  }, [open, project, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        status: values.status,
        startDate: values.startDate || undefined,
        endDate: values.endDate || undefined,
      };
      const result = project
        ? await projectsApi.update(project._id, payload)
        : await projectsApi.create(payload);
      toast.success(isEdit ? 'Project updated' : 'Project created');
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
      title={isEdit ? 'Edit project' : 'New project'}
      description={
        isEdit
          ? 'Update project details.'
          : 'Create a project to start tracking work.'
      }
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input
          label="Name"
          placeholder="e.g. Website redesign"
          error={errors.name?.message}
          {...register('name')}
        />
        <Textarea
          label="Description"
          rows={3}
          placeholder="What's this project about?"
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Select label="Status" error={errors.status?.message} {...register('status')}>
            <option value={ProjectStatus.ACTIVE}>Active</option>
            <option value={ProjectStatus.COMPLETED}>Completed</option>
            <option value={ProjectStatus.ARCHIVED}>Archived</option>
          </Select>
          <Input
            type="date"
            label="Start date"
            error={errors.startDate?.message}
            {...register('startDate')}
          />
          <Input
            type="date"
            label="End date"
            error={errors.endDate?.message}
            {...register('endDate')}
          />
        </div>
      </form>
    </Modal>
  );
};
