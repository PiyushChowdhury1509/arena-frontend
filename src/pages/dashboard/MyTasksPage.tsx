import { useEffect, useState } from 'react';
import { dashboardApi } from '../../api/dashboard.api';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import { TaskRow } from '../../features/tasks/TaskRow';
import { EmptyState } from '../../components/EmptyState';
import type { Task } from '../../types';

export const MyTasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.myTasks().then(setTasks).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div>
      <PageHeader
        title="My tasks"
        subtitle="Open tasks assigned to you, sorted by due date and priority."
      />
      {tasks.length === 0 ? (
        <EmptyState
          title="Nothing on your plate"
          description="You're all caught up — enjoy a coffee."
        />
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => (
            <TaskRow key={t._id} task={t} />
          ))}
        </div>
      )}
    </div>
  );
};
