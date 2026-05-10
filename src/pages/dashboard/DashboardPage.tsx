import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderKanban,
  RefreshCw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '../../api/dashboard.api';
import { Button } from '../../components/Button';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import {
  TaskStatus,
  TaskStatusLabel,
} from '../../constants/enums';
import { TaskRow } from '../../features/tasks/TaskRow';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import { useAuthStore } from '../../store/auth.store';
import type {
  DashboardOverview,
  DashboardStats,
  Task,
} from '../../types';
import { format, parseISO } from 'date-fns';

const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: '#94a3b8',
  [TaskStatus.IN_PROGRESS]: '#3b82f6',
  [TaskStatus.IN_REVIEW]: '#f59e0b',
  [TaskStatus.DONE]: '#10b981',
  [TaskStatus.CANCELLED]: '#f43f5e',
};

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone: string;
  hint?: string;
}

const StatCard = ({ label, value, icon, tone, hint }: StatCardProps) => (
  <Card className="overflow-hidden">
    <div className="flex items-start gap-4 p-5">
      <span className={`grid size-10 place-items-center rounded-lg ${tone}`}>
        {icon}
      </span>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-500">{hint}</p>}
      </div>
    </div>
  </Card>
);

export const DashboardPage = () => {
  const user = useAuthStore((s) => s.user);
  const isAdmin = useIsAdmin();
  return isAdmin ? (
    <AdminDashboard userName={user?.name} />
  ) : (
    <EmployeeDashboard userName={user?.name} />
  );
};

const AdminDashboard = ({ userName }: { userName?: string }) => {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [series, setSeries] = useState<
    Array<{ date: string; completed: number; created: number }>
  >([]);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [o, s, c, m] = await Promise.all([
        dashboardApi.overview(),
        dashboardApi.stats(),
        dashboardApi.completionByDay(),
        dashboardApi.myTasks(),
      ]);
      setOverview(o);
      setStats(s);
      setSeries(c);
      setMyTasks(m);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onFocus = () => load(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  if (loading) return <PageSpinner />;

  const completedTasks = stats?.byStatus.done ?? 0;
  const totalTasks = overview?.tasks ?? 0;

  const statusData = stats
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => ({
          name: TaskStatusLabel[k as TaskStatus],
          value: v,
          color: STATUS_COLORS[k as TaskStatus],
        }))
    : [];

  const dailySeries = series.map((d) => ({
    ...d,
    label: format(parseISO(d.date), 'MMM d'),
  }));

  return (
    <div>
      <PageHeader
        title={`Hi, ${userName?.split(' ')[0] ?? 'there'} 👋`}
        subtitle="Company-wide overview across the projects you manage."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />}
            onClick={() => load(true)}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Projects"
          value={overview?.projects ?? 0}
          icon={<FolderKanban className="size-5 text-brand-600" />}
          tone="bg-brand-50"
        />
        <StatCard
          label="Total tasks"
          value={totalTasks}
          icon={<ClipboardList className="size-5 text-blue-600" />}
          tone="bg-blue-50"
        />
        <StatCard
          label="Completed"
          value={completedTasks}
          icon={<CheckCircle2 className="size-5 text-emerald-600" />}
          tone="bg-emerald-50"
          hint={
            totalTasks > 0
              ? `${Math.round((completedTasks / totalTasks) * 100)}% of all tasks`
              : undefined
          }
        />
        <StatCard
          label="My overdue"
          value={overview?.myOverdueTasks ?? 0}
          icon={<AlertTriangle className="size-5 text-rose-600" />}
          tone="bg-rose-50"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tasks completion (last 14 days)</CardTitle>
          </CardHeader>
          <CardBody>
            <div className="h-64 w-full">
              <ResponsiveContainer>
                <LineChart data={dailySeries} margin={{ top: 10, right: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: '1px solid #e2e8f0',
                      fontSize: 12,
                    }}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    name="Completed"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="created"
                    name="Created"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By status</CardTitle>
          </CardHeader>
          <CardBody>
            {statusData.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No tasks yet
              </p>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={75}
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
                    <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Tasks created vs completed</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="h-56 w-full">
            <ResponsiveContainer>
              <BarChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                  }}
                />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 12, paddingTop: 10 }}
                />
                <Bar
                  dataKey="created"
                  name="Created"
                  fill="#a5b4fc"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#34d399"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>My open tasks</CardTitle>
          <Link
            to="/tasks/mine"
            className="text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all →
          </Link>
        </CardHeader>
        <CardBody className="space-y-2">
          {myTasks.length === 0 ? (
            <EmptyState
              title="No open tasks assigned to you"
              description="You can browse all tasks across your projects."
              action={
                <Link to="/tasks">
                  <Button variant="outline">Browse tasks</Button>
                </Link>
              }
            />
          ) : (
            myTasks.slice(0, 6).map((t) => <TaskRow key={t._id} task={t} />)
          )}
        </CardBody>
      </Card>
    </div>
  );
};

const EmployeeDashboard = ({ userName }: { userName?: string }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [overdue, setOverdue] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const [s, m, o] = await Promise.all([
        dashboardApi.stats(),
        dashboardApi.myTasks(),
        dashboardApi.overdue(),
      ]);
      setStats(s);
      setMyTasks(m);
      setOverdue(o);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    const onFocus = () => load(true);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [load]);

  if (loading) return <PageSpinner />;

  const statusData = stats
    ? Object.entries(stats.byStatus)
        .filter(([, v]) => v > 0)
        .map(([k, v]) => ({
          name: TaskStatusLabel[k as TaskStatus],
          value: v,
          color: STATUS_COLORS[k as TaskStatus],
        }))
    : [];

  const totalTime = myTasks.reduce(
    (acc, t) => acc + (t.workedMinutes ?? 0),
    0,
  );

  return (
    <div>
      <PageHeader
        title={`Hi, ${userName?.split(' ')[0] ?? 'there'} 👋`}
        subtitle="Your tasks, deadlines, and progress."
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />}
            onClick={() => load(true)}
          >
            Refresh
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Assigned to me"
          value={stats?.totalAssigned ?? 0}
          icon={<ClipboardList className="size-5 text-brand-600" />}
          tone="bg-brand-50"
        />
        <StatCard
          label="Done this week"
          value={stats?.completedThisWeek ?? 0}
          icon={<CheckCircle2 className="size-5 text-emerald-600" />}
          tone="bg-emerald-50"
        />
        <StatCard
          label="Overdue"
          value={stats?.overdue ?? 0}
          icon={<AlertTriangle className="size-5 text-rose-600" />}
          tone="bg-rose-50"
        />
        <StatCard
          label="Time logged"
          value={Math.round(totalTime / 60)}
          icon={<Clock className="size-5 text-violet-600" />}
          tone="bg-violet-50"
          hint="hours on open tasks"
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>My open tasks</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2">
            {myTasks.length === 0 ? (
              <EmptyState
                title="Nothing on your plate"
                description="You're all caught up — enjoy a coffee."
              />
            ) : (
              myTasks.slice(0, 8).map((t) => <TaskRow key={t._id} task={t} />)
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
                <Link
                  to="/tasks/overdue"
                  className="text-sm font-medium text-brand-600 hover:text-brand-700"
                >
                  View all →
                </Link>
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
