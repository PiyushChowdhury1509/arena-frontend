import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Loader2 } from 'lucide-react';
import { TaskStatus, TaskStatusLabel } from '../../constants/enums';
import { StatusBadge } from '../../components/Badge';
import { cn } from '../../utils/cn';

interface Props {
  status: TaskStatus;
  editable: boolean;
  onChange: (status: TaskStatus) => Promise<void> | void;
}

const STATUS_DOT: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'bg-slate-400',
  [TaskStatus.IN_PROGRESS]: 'bg-blue-500',
  [TaskStatus.IN_REVIEW]: 'bg-amber-500',
  [TaskStatus.DONE]: 'bg-emerald-500',
  [TaskStatus.CANCELLED]: 'bg-rose-500',
};

export const StatusEditor = ({ status, editable, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('mousedown', handler);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', handler);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  if (!editable) {
    return <StatusBadge status={status} />;
  }

  const select = async (next: TaskStatus) => {
    if (next === status) {
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      await onChange(next);
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'group inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset transition-colors',
          'bg-slate-100 text-slate-700 ring-slate-200',
          'hover:ring-brand-300 hover:bg-brand-50/50',
          'disabled:cursor-not-allowed disabled:opacity-70',
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={cn('size-2 rounded-full', STATUS_DOT[status])} />
        <span>{TaskStatusLabel[status]}</span>
        {busy ? (
          <Loader2 className="size-3 animate-spin text-slate-400" />
        ) : (
          <ChevronDown
            className={cn(
              'size-3 text-slate-400 transition-transform',
              open && 'rotate-180',
            )}
          />
        )}
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 top-full z-30 mt-1.5 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {Object.values(TaskStatus).map((s) => {
            const isActive = s === status;
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => select(s)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-1.5 text-sm transition-colors',
                    isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-slate-700 hover:bg-slate-50',
                  )}
                >
                  <span className="inline-flex items-center gap-2">
                    <span className={cn('size-2 rounded-full', STATUS_DOT[s])} />
                    {TaskStatusLabel[s]}
                  </span>
                  {isActive && <Check className="size-3.5 text-brand-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
