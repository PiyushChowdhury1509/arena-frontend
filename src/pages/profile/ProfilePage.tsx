import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/Card';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { PageHeader } from '../../components/PageHeader';
import { Avatar } from '../../components/Avatar';
import { usersApi } from '../../api/users.api';
import { useAuthStore } from '../../store/auth.store';
import { extractError } from '../../api/client';
import { ActivityFeed } from '../../features/activity/ActivityFeed';

const schema = z.object({
  name: z.string().min(2).max(100),
  avatarUrl: z
    .string()
    .url('Must be a valid URL')
    .or(z.literal(''))
    .optional(),
});
type FormValues = z.infer<typeof schema>;

export const ProfilePage = () => {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', avatarUrl: '' },
  });

  useEffect(() => {
    if (user) {
      reset({ name: user.name, avatarUrl: user.avatarUrl ?? '' });
    }
  }, [user, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      const updated = await usersApi.updateMe({
        name: values.name,
        avatarUrl: values.avatarUrl || undefined,
      });
      setUser(updated);
      toast.success('Profile updated');
      reset({ name: updated.name, avatarUrl: updated.avatarUrl ?? '' });
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (!user) return null;

  return (
    <div>
      <PageHeader title="Profile" subtitle="Manage your account details." />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="mb-6 flex items-center gap-4">
              <Avatar name={user.name} src={user.avatarUrl} size="lg" />
              <div>
                <p className="text-base font-semibold text-slate-900">
                  {user.name}
                </p>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
              <Input label="Name" error={errors.name?.message} {...register('name')} />
              <Input
                label="Avatar URL"
                placeholder="https://…"
                error={errors.avatarUrl?.message}
                hint="Paste a URL to use as your profile picture."
                {...register('avatarUrl')}
              />
              <div>
                <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                  Save changes
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardBody>
            <ActivityFeed source="me" />
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
