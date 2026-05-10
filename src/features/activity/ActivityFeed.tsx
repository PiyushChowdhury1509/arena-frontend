import { useEffect, useState } from 'react';
import { activityApi } from '../../api/activity.api';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../components/EmptyState';
import { Spinner } from '../../components/Spinner';
import { Button } from '../../components/Button';
import { ActivityActionLabel } from '../../constants/enums';
import type { ActivityItem } from '../../types';
import { formatRelative } from '../../utils/format';

interface Props {
  source: 'me' | { projectId: string };
}

export const ActivityFeed = ({ source }: Props) => {
  const [items, setItems] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    const promise =
      source === 'me'
        ? activityApi.myActivity({ page, limit: 20 })
        : activityApi.forProject(source.projectId, { page, limit: 20 });
    promise
      .then((res) => {
        if (!alive) return;
        setItems((prev) => (page === 1 ? res.items : [...prev, ...res.items]));
        setHasMore(page < res.totalPages);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [page, source]);

  if (loading && items.length === 0) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState title="No activity yet" description="Actions will appear here as your team works." />
    );
  }

  return (
    <div>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item._id} className="flex gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <Avatar name={item.actor?.name ?? '?'} src={item.actor?.avatarUrl} />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-800">
                <span className="font-medium">{item.actor?.name ?? 'Someone'}</span>{' '}
                {ActivityActionLabel[item.action] ?? item.action}
                {item.metadata && typeof item.metadata.title === 'string' && (
                  <span className="text-slate-600"> · "{item.metadata.title}"</span>
                )}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatRelative(item.createdAt)}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <Button variant="outline" size="sm" onClick={() => setPage((p) => p + 1)} loading={loading}>
            Load more
          </Button>
        </div>
      )}
    </div>
  );
};
