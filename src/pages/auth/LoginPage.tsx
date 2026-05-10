import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/auth.store';
import { extractError } from '../../api/client';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Min 8 characters'),
});
type FormValues = z.infer<typeof schema>;

const TEST_CREDENTIALS = {
  admin: { email: 'piyadmin@gmail.com', password: 'abcdefgh' },
  user: { email: 'piyuser@gmail.com', password: 'abcdefgh' },
} as const;

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const setSession = useAuthStore((s) => s.setSession);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    setValue,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const fillTestCredentials = (kind: 'admin' | 'user') => {
    const creds = TEST_CREDENTIALS[kind];
    setValue('email', creds.email, { shouldValidate: true });
    setValue('password', creds.password, { shouldValidate: true });
  };

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await authApi.login(values);
      setSession(res.accessToken, {
        _id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: res.user.role,
      });
      toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`);
      const from = (location.state as { from?: string } | null)?.from ?? '/';
      navigate(from, { replace: true });
    } catch (err) {
      setError('password', { message: extractError(err) });
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">
          Sign in to your account to continue.
        </p>
      </div>
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          leftIcon={<Mail className="size-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          leftIcon={<Lock className="size-4" />}
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wider text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        Or use a test account
        <span className="h-px flex-1 bg-slate-200" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="outline"
          leftIcon={<ShieldCheck className="size-4" />}
          onClick={() => fillTestCredentials('admin')}
          disabled={isSubmitting}
        >
          Fill admin
        </Button>
        <Button
          type="button"
          variant="outline"
          leftIcon={<Briefcase className="size-4" />}
          onClick={() => fillTestCredentials('user')}
          disabled={isSubmitting}
        >
          Fill employee
        </Button>
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-brand-600 hover:text-brand-700">
          Create one
        </Link>
      </p>
    </>
  );
};
