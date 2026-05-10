import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { authApi } from '../../api/auth.api';
import { useAuthStore } from '../../store/auth.store';
import { extractError } from '../../api/client';
import { SystemRole } from '../../constants/enums';
import { cn } from '../../utils/cn';

const schema = z
  .object({
    name: z.string().min(2, 'At least 2 characters').max(100),
    email: z.string().email('Enter a valid email'),
    password: z.string().min(8, 'Min 8 characters'),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: 'Passwords do not match',
    path: ['confirm'],
  });
type FormValues = z.infer<typeof schema>;

const roleCards = [
  {
    role: SystemRole.USER,
    title: 'I’m an employee',
    description: 'I work on tasks assigned to me in a project.',
    icon: Briefcase,
  },
  {
    role: SystemRole.ADMIN,
    title: 'I’m an admin',
    description: 'I create projects and manage teams.',
    icon: ShieldCheck,
  },
];

export const SignupPage = () => {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);
  const [role, setRole] = useState<SystemRole>(SystemRole.USER);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async ({ confirm: _c, ...values }: FormValues) => {
    void _c;
    try {
      const res = await authApi.signup({ ...values, role });
      setSession(res.accessToken, {
        _id: res.user.id,
        name: res.user.name,
        email: res.user.email,
        role: res.user.role,
      });
      toast.success(`Account created · welcome, ${res.user.name.split(' ')[0]}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setError('email', { message: extractError(err) });
    }
  };

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Create your account</h1>
        <p className="mt-1 text-sm text-slate-500">
          Get started in under a minute.
        </p>
      </div>

      <div className="mb-5">
        <p className="mb-2 text-sm font-medium text-slate-700">
          What's your role?
        </p>
        <div className="grid grid-cols-2 gap-2">
          {roleCards.map((opt) => (
            <button
              key={opt.role}
              type="button"
              onClick={() => setRole(opt.role)}
              className={cn(
                'flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition',
                role === opt.role
                  ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-200'
                  : 'border-slate-200 bg-white hover:border-slate-300',
              )}
            >
              <opt.icon
                className={cn(
                  'size-5',
                  role === opt.role ? 'text-brand-600' : 'text-slate-400',
                )}
              />
              <span className="text-sm font-semibold text-slate-900">
                {opt.title}
              </span>
              <span className="text-xs text-slate-500">{opt.description}</span>
            </button>
          ))}
        </div>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Ada Lovelace"
          leftIcon={<User className="size-4" />}
          error={errors.name?.message}
          {...register('name')}
        />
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
          autoComplete="new-password"
          placeholder="At least 8 characters"
          leftIcon={<Lock className="size-4" />}
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          leftIcon={<Lock className="size-4" />}
          error={errors.confirm?.message}
          {...register('confirm')}
        />
        <Button type="submit" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </>
  );
};
