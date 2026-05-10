import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Check, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Drawer } from '../../components/Drawer';
import { Button } from '../../components/Button';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { Avatar } from '../../components/Avatar';
import { notificationsApi } from '../../api/notifications.api';
import { useNotificationsStore } from '../../store/notifications.store';
import { formatRelative } from '../../utils/format';
import type { NotificationItem } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const NotificationsPanel = ({ open, onClose }: Props) => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const refresh = useNotificationsStore((s) => s.refresh);
  const decrement = useNotificationsStore((s) => s.decrement);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setLoading(true);
    notificationsApi
      .list({ limit: 30 })
      .then((res) => alive && setItems(res.items))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [open]);

  const markOne = async (id: string) => {
    setItems((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n)),
    );
    try {
      await notificationsApi.markAsRead(id);
      decrement();
    } catch {
      // revert
      setItems((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: false } : n)),
      );
    }
  };

  const markAll = async () => {
    const previouslyUnread = items.filter((n) => !n.read).length;
    if (previouslyUnread === 0) return;
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await notificationsApi.markAllAsRead();
      decrement(previouslyUnread);
      toast.success('All notifications marked as read');
    } catch {
      // refetch on failure
      refresh();
    }
  };

  return (
    <Drawer open={open} onClose={onClose} title="Notifications" width="w-full max-w-md">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Recent
        </p>
        <Button
          size="sm"
          variant="ghost"
          onClick={markAll}
          leftIcon={<CheckCheck className="size-4" />}
          disabled={items.every((n) => n.read)}
        >
          Mark all read
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : items.length === 0 ? (
        <div className="p-6">
          <EmptyState
            title="You're all caught up"
            description="New notifications will appear here."
            icon={<BellOff className="size-6" />}
          />
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {items.map((n) => (
            <li
              key={n._id}
              className={`group flex gap-3 px-5 py-4 ${
                n.read ? 'bg-white' : 'bg-brand-50/40'
              }`}
            >
              <div className="pt-0.5">
                {n.actor ? (
                  <Avatar name={n.actor.name} src={n.actor.avatarUrl} />
                ) : (
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                    <Bell className="size-4" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-800">
                  <span className="font-medium">
                    {n.actor?.name ?? 'System'}
                  </span>{' '}
                  · {n.message}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{formatRelative(n.createdAt)}</span>
                  {n.project && (
                    <Link
                      onClick={onClose}
                      to={`/projects/${n.project._id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {n.project.name}
                    </Link>
                  )}
                  {n.task && (
                    <Link
                      onClick={onClose}
                      to={`/tasks/${n.task._id}`}
                      className="text-brand-600 hover:underline"
                    >
                      {n.task.title}
                    </Link>
                  )}
                </div>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => markOne(n._id)}
                  className="self-start rounded-md p-1 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Mark read"
                >
                  <Check className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-slate-100 px-5 py-3 text-center">
        <Link
          to="/notifications"
          onClick={onClose}
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          View all notifications →
        </Link>
      </div>
    </Drawer>
  );
};
