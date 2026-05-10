import { cn } from '../utils/cn';

interface Props {
  className?: string;
  variant?: 'default' | 'inverted';
}

export const BrandLogo = ({ className, variant = 'default' }: Props) => {
  if (variant === 'inverted') {
    return (
      <span
        className={cn(
          'inline-flex shrink-0 items-center justify-center rounded-lg bg-white p-1 shadow-sm',
          className,
        )}
      >
        <img src="/favicon.svg" alt="Arena" className="size-full" />
      </span>
    );
  }
  return (
    <img
      src="/favicon.svg"
      alt="Arena"
      className={cn('shrink-0', className)}
    />
  );
};
