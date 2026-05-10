import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, BellOff, Check, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { notificationsApi } from '../../api/notifications.api';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card, CardBody } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import { useNotificationsStore } from '../../store/notifications.store';
import { formatRelative } from '../../utils/format';
import type { NotificationItem } from '../../types';
import { cn } from '../../utils/cn';

export const NotificationsPage = () => {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const refresh = useNotificationsStore((s) => s.refresh);
  const decrement = useNotificationsStore((s) => s.decrement);

  useEffect(() => {
    setLoading(true);
    notificationsApi
      .list({ page, limit: 20, unreadOnly })
      .then((res) => {
        setItems(res.items);
        setTotalPages(res.totalPages);
      })
      .finally(() => setLoading(false));
  }, [page, unreadOnly]);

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
      refresh();
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay on top of what's happening across your projects."
        actions={
          <div className="flex gap-2">
            <Button
              variant={unreadOnly ? 'primary' : 'outline'}
              size="sm"
              onClick={() => {
                setUnreadOnly((v) => !v);
                setPage(1);
              }}
            >
              {unreadOnly ? 'Showing unread' : 'Show all'}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={markAll}
              leftIcon={<CheckCheck className="size-4" />}
              disabled={items.every((n) => n.read)}
            >
              Mark all read
            </Button>
          </div>
        }
      />

      {loading ? (
        <PageSpinner />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BellOff className="size-6" />}
          title="No notifications"
          description={
            unreadOnly
              ? "You're all caught up!"
              : 'When something happens, you will see it here.'
          }
        />
      ) : (
        <Card>
          <CardBody className="p-0">
            <ul className="divide-y divide-slate-100">
              {items.map((n) => (
                <li
                  key={n._id}
                  className={cn(
                    'group flex gap-3 px-5 py-4 transition',
                    !n.read && 'bg-brand-50/40',
                  )}
                >
                  <div className="pt-0.5">
                    {n.actor ? (
                      <Avatar name={n.actor.name} src={n.actor.avatarUrl} size="md" />
                    ) : (
                      <span className="inline-flex size-10 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                        <Bell className="size-5" />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-slate-800">
                        <span className="font-medium">
                          {n.actor?.name ?? 'System'}
                        </span>{' '}
                        · {n.message}
                      </p>
                      {!n.read && <Badge tone="indigo">New</Badge>}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>{formatRelative(n.createdAt)}</span>
                      {n.project && (
                        <Link
                          to={`/projects/${n.project._id}`}
                          className="text-brand-600 hover:underline"
                        >
                          {n.project.name}
                        </Link>
                      )}
                      {n.task && (
                        <Link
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
                      className="self-start rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Mark read"
                    >
                      <Check className="size-4" />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      )}

      {totalPages > 1 && !loading && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
