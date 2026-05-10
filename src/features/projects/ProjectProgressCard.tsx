import { useEffect, useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { dashboardApi } from '../../api/dashboard.api';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/Card';
import { Spinner } from '../../components/Spinner';
import { Avatar } from '../../components/Avatar';
import { TaskStatus, TaskStatusLabel } from '../../constants/enums';
import type { ProjectProgress } from '../../types';

const STATUS_COLORS: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: '#94a3b8',
  [TaskStatus.IN_PROGRESS]: '#3b82f6',
  [TaskStatus.IN_REVIEW]: '#f59e0b',
  [TaskStatus.DONE]: '#10b981',
  [TaskStatus.CANCELLED]: '#f43f5e',
};

export const ProjectProgressCard = ({ projectId }: { projectId: string }) => {
  const [progress, setProgress] = useState<ProjectProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dashboardApi
      .projectProgress(projectId)
      .then(setProgress)
      .finally(() => setLoading(false));
  }, [projectId]);

  if (loading) {
    return (
      <Card>
        <CardBody className="flex justify-center py-10">
          <Spinner />
        </CardBody>
      </Card>
    );
  }

  if (!progress) return null;

  const statusData = Object.entries(progress.byStatus)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => ({
      name: TaskStatusLabel[k as TaskStatus],
      value: v,
      color: STATUS_COLORS[k as TaskStatus],
    }));

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Progress overview</CardTitle>
        </CardHeader>
        <CardBody>
          <div className="mb-4 flex items-center gap-3">
            <span className="text-3xl font-semibold text-slate-900">
              {progress.completionPercent}%
            </span>
            <span className="text-sm text-slate-500">
              {progress.completed} of {progress.total} tasks completed
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all"
              style={{ width: `${progress.completionPercent}%` }}
            />
          </div>

          <div className="mt-6">
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-slate-500">
              By assignee
            </p>
            {progress.byAssignee.length === 0 ? (
              <p className="text-sm text-slate-500">No assigned tasks yet.</p>
            ) : (
              <ul className="space-y-2">
                {progress.byAssignee.map((a) => (
                  <li
                    key={a._id}
                    className="flex items-center gap-3 rounded-lg border border-slate-200 p-2"
                  >
                    <Avatar name={a.user.name} src={a.user.avatarUrl} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        {a.user.name}
                      </p>
                      <p className="text-xs text-slate-500">{a.user.email}</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-700">
                      {a.count}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>By status</CardTitle>
        </CardHeader>
        <CardBody>
          {statusData.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No tasks</p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={70}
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
          <ul className="mt-4 space-y-2 text-sm">
            {statusData.map((d) => (
              <li key={d.name} className="flex items-center justify-between">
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
    </div>
  );
};
