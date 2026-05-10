import { useEffect, useState } from 'react';
import { dashboardApi } from '../../api/dashboard.api';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import { TaskRow } from '../../features/tasks/TaskRow';
import { EmptyState } from '../../components/EmptyState';
import type { Task } from '../../types';

export const OverdueTasksPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.overdue().then(setTasks).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSpinner />;

  return (
    <div>
      <PageHeader
        title="Overdue tasks"
        subtitle="Tasks past their due date that aren't done yet."
      />
      {tasks.length === 0 ? (
        <EmptyState
          title="Nothing overdue 🎉"
          description="You're staying on top of your deadlines."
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
