import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ClipboardList,
  Edit,
  PieChart,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { projectsApi } from '../../api/projects.api';
import { tasksApi } from '../../api/tasks.api';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { Card, CardBody } from '../../components/Card';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { EmptyState } from '../../components/EmptyState';
import { PageSpinner } from '../../components/Spinner';
import { extractError } from '../../api/client';
import { ProjectStatus, ProjectRole } from '../../constants/enums';
import type { Project, ProjectMember, Task, UserRef } from '../../types';
import { TaskRow } from '../../features/tasks/TaskRow';
import { MembersTab } from '../../features/members/MembersTab';
import { ActivityFeed } from '../../features/activity/ActivityFeed';
import { ProjectProgressCard } from '../../features/projects/ProjectProgressCard';
import { ProjectFormModal } from '../../features/projects/ProjectFormModal';
import { TaskFormModal } from '../../features/tasks/TaskFormModal';
import { useAuthStore } from '../../store/auth.store';
import { formatDate } from '../../utils/format';
import { cn } from '../../utils/cn';

type Tab = 'tasks' | 'members' | 'progress' | 'activity';

const statusToTone = {
  [ProjectStatus.ACTIVE]: 'green',
  [ProjectStatus.COMPLETED]: 'indigo',
  [ProjectStatus.ARCHIVED]: 'slate',
} as const;

export const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const me = useAuthStore((s) => s.user);
  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('tasks');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      projectsApi.findOne(id),
      projectsApi.listMembers(id),
      tasksApi.list({ projectId: id, limit: 100, sortBy: 'updatedAt' }),
    ])
      .then(([p, m, t]) => {
        setProject(p);
        setMembers(m);
        setTasks(t.items);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const myMembership = useMemo(
    () => members.find((m) => m.user._id === me?._id),
    [members, me?._id],
  );
  const canManage =
    myMembership?.role === ProjectRole.OWNER ||
    myMembership?.role === ProjectRole.MANAGER;
  const canCreateTask =
    canManage || myMembership?.role === ProjectRole.MEMBER;
  const isOwner = myMembership?.role === ProjectRole.OWNER;

  const refreshTasks = () =>
    tasksApi
      .list({ projectId: id, limit: 100, sortBy: 'updatedAt' })
      .then((res) => setTasks(res.items));

  if (loading) return <PageSpinner />;
  if (!project) return <p>Project not found.</p>;

  const owner =
    typeof project.owner === 'object' ? (project.owner as UserRef) : null;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'tasks', label: 'Tasks', icon: <ClipboardList className="size-4" /> },
    { key: 'members', label: 'Members', icon: <Users className="size-4" /> },
    { key: 'progress', label: 'Progress', icon: <PieChart className="size-4" /> },
    { key: 'activity', label: 'Activity', icon: <Activity className="size-4" /> },
  ];

  return (
    <div>
      <div className="mb-4">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700"
        >
          <ArrowLeft className="size-4" /> Back to projects
        </Link>
      </div>

      <Card className="mb-6">
        <CardBody className="p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-2xl font-semibold text-slate-900">
                  {project.name}
                </h1>
                <Badge tone={statusToTone[project.status]}>{project.status}</Badge>
              </div>
              <p className="mt-2 max-w-3xl text-sm text-slate-600">
                {project.description || 'No description provided.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                {owner && (
                  <span className="inline-flex items-center gap-2">
                    <Avatar name={owner.name} src={owner.avatarUrl} size="xs" />
                    Owned by {owner.name}
                  </span>
                )}
                {project.startDate && (
                  <span>Starts {formatDate(project.startDate)}</span>
                )}
                {project.endDate && (
                  <span>Due {formatDate(project.endDate)}</span>
                )}
                <span>Updated {formatDate(project.updatedAt)}</span>
              </div>
            </div>
            {canManage && (
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  leftIcon={<Edit className="size-4" />}
                  onClick={() => setEditOpen(true)}
                >
                  Edit
                </Button>
                {isOwner && (
                  <Button
                    variant="danger"
                    leftIcon={<Trash2 className="size-4" />}
                    onClick={() => setDeleteOpen(true)}
                  >
                    Delete
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardBody>
      </Card>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <nav className="flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                'flex items-center gap-2 border-b-2 px-3 py-2 text-sm font-medium transition-colors',
                tab === t.key
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-slate-600 hover:text-slate-900',
              )}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </nav>
        {tab === 'tasks' && canCreateTask && (
          <Button
            size="sm"
            leftIcon={<Plus className="size-4" />}
            onClick={() => setTaskOpen(true)}
          >
            New task
          </Button>
        )}
      </div>

      {tab === 'tasks' && (
        <div>
          {tasks.length === 0 ? (
            <EmptyState
              title="No tasks yet"
              description="Create your first task to start tracking work."
              action={
                canCreateTask && (
                  <Button
                    leftIcon={<Plus className="size-4" />}
                    onClick={() => setTaskOpen(true)}
                  >
                    New task
                  </Button>
                )
              }
            />
          ) : (
            <div className="space-y-2">
              {tasks.map((t) => (
                <TaskRow key={t._id} task={t} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'members' && (
        <MembersTab projectId={project._id} canManage={!!canManage} />
      )}

      {tab === 'progress' && <ProjectProgressCard projectId={project._id} />}

      {tab === 'activity' && (
        <ActivityFeed source={{ projectId: project._id }} />
      )}

      <ProjectFormModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        project={project}
        onSuccess={(p) => setProject(p)}
      />

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          try {
            await projectsApi.remove(project._id);
            toast.success('Project deleted');
            navigate('/projects', { replace: true });
          } catch (err) {
            toast.error(extractError(err));
          }
        }}
        title="Delete project?"
        description="This will permanently remove the project and its memberships. Tasks will remain orphaned."
        confirmLabel="Delete project"
        destructive
      />

      <TaskFormModal
        open={taskOpen}
        onClose={() => setTaskOpen(false)}
        defaultProjectId={project._id}
        members={members}
        onSuccess={() => {
          setTaskOpen(false);
          refreshTasks();
        }}
      />
    </div>
  );
};
