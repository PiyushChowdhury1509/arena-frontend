import { Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

export const Spinner = ({ className }: { className?: string }) => (
  <Loader2 className={cn('size-5 animate-spin text-brand-500', className)} />
);

export const PageSpinner = () => (
  <div className="flex h-full min-h-[40vh] items-center justify-center">
    <Spinner className="size-7" />
  </div>
);
