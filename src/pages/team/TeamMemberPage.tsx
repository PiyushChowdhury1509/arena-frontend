import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { dashboardApi } from '../../api/dashboard.api';
import { usersApi } from '../../api/users.api';
import { Avatar } from '../../components/Avatar';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { PageSpinner } from '../../components/Spinner';
import { TaskRow } from '../../features/tasks/TaskRow';
import {
  TaskStatus,
  TaskStatusLabel,
} from '../../constants/enums';
import type { DashboardStats, Task, User } from '../../types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: '#94a3b8',
  [TaskStatus.IN_PROGRESS]: '#3b82f6',
  [TaskStatus.IN_REVIEW]: '#f59e0b',
  [TaskStatus.DONE]: '#10b981',
  [TaskStatus.CANCELLED]: '#f43f5e',
};

const StatChip = ({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
}) => (
  <Card>
    <div className="flex items-start gap-3 p-4">
      <span className={`grid size-9 place-items-center rounded-lg ${tone}`}>
        {icon}
      </span>
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="text-xl font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  </Card>
);

export const TeamMemberPage = () => {
  const { userId } = useParams<{ userId: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [overdue, setOverdue] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    Promise.all([
      usersApi.findOne(userId),
      dashboardApi.userStats(userId),
      dashboardApi.userTasks(userId),
      dashboardApi.userOverdue(userId),
    ])
      .then(([u, s, t, o]) => {
        setUser(u);
        setStats(s);
        setTasks(t);
        setOverdue(o);
      })
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <PageSpinner />;
  if (!user) return <p>Employee not found.</p>;

  const completed = stats?.byStatus.done ?? 0;
  const totalTime = tasks.reduce((acc, t) => acc + (t.workedMinutes ?? 0), 0);

  const statusData = stats
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => ({
          name: TaskStatusLabel[k as TaskStatus],
          value: v,
          color: STATUS_COLORS[k as TaskStatus],
        }))
    : [];

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/team"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft className="size-4" /> Back to team
        </Link>
      </div>

      <Card className="mb-6">
        <CardBody className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
          <Avatar name={user.name} src={user.avatarUrl} size="lg" />
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {user.name}
            </h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatChip
          label="Assigned"
          value={stats?.totalAssigned ?? 0}
          icon={<ClipboardList className="size-4 text-brand-600" />}
          tone="bg-brand-50"
        />
        <StatChip
          label="Completed"
          value={completed}
          icon={<CheckCircle2 className="size-4 text-emerald-600" />}
          tone="bg-emerald-50"
        />
        <StatChip
          label="Overdue"
          value={stats?.overdue ?? 0}
          icon={<AlertTriangle className="size-4 text-rose-600" />}
          tone="bg-rose-50"
        />
        <StatChip
          label="Time logged"
          value={Math.round(totalTime / 60)}
          icon={<Clock className="size-4 text-violet-600" />}
          tone="bg-violet-50"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Open tasks</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2">
            {tasks.length === 0 ? (
              <EmptyState
                title="No open tasks"
                description="This employee has no tasks assigned right now."
              />
            ) : (
              tasks.map((t) => <TaskRow key={t._id} task={t} />)
            )}
          </CardBody>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>By status</CardTitle>
            </CardHeader>
            <CardBody>
              {statusData.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No tasks yet
                </p>
              ) : (
                <div className="h-44 w-full">
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={35}
                        outerRadius={60}
                        paddingAngle={3}
                      >
                        {statusData.map((d, i) => (
                          <Cell key={i} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: 12,
                          border: '1px solid #e2e8f0',
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
              <ul className="mt-2 space-y-1.5 text-sm">
                {statusData.map((d) => (
                  <li
                    key={d.name}
                    className="flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2 text-slate-600">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ background: d.color }}
                      />
                      {d.name}
                    </span>
                    <span className="font-medium text-slate-900">{d.value}</span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          {overdue.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-rose-700">Overdue</CardTitle>
              </CardHeader>
              <CardBody className="space-y-2">
                {overdue.slice(0, 4).map((t) => (
                  <TaskRow key={t._id} task={t} />
                ))}
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
