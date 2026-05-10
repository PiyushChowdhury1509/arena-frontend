import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, FolderKanban } from 'lucide-react';
import { projectsApi } from '../../api/projects.api';
import { Button } from '../../components/Button';
import { Card, CardBody } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import { Select } from '../../components/Select';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { formatDate } from '../../utils/format';
import { ProjectFormModal } from '../../features/projects/ProjectFormModal';
import { ProjectStatus } from '../../constants/enums';
import { useIsAdmin } from '../../hooks/useIsAdmin';
import type { Project, UserRef } from '../../types';

const PAGE_SIZE = 9;

const statusToTone = {
  [ProjectStatus.ACTIVE]: 'green',
  [ProjectStatus.COMPLETED]: 'indigo',
  [ProjectStatus.ARCHIVED]: 'slate',
} as const;

export const ProjectsListPage = () => {
  const isAdmin = useIsAdmin();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    projectsApi.list().then(setProjects).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === 'all' || p.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) return <PageSpinner />;

  return (
    <div>
      <PageHeader
        title="Projects"
        subtitle="All projects you have access to."
        actions={
          isAdmin ? (
            <Button leftIcon={<Plus className="size-4" />} onClick={() => setCreateOpen(true)}>
              New project
            </Button>
          ) : null
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <Input
            placeholder="Search projects…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search className="size-4" />}
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as ProjectStatus | 'all');
            setPage(1);
          }}
          className="sm:w-48"
        >
          <option value="all">All statuses</option>
          <option value={ProjectStatus.ACTIVE}>Active</option>
          <option value={ProjectStatus.COMPLETED}>Completed</option>
          <option value={ProjectStatus.ARCHIVED}>Archived</option>
        </Select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="size-6" />}
          title={projects.length === 0 ? 'No projects yet' : 'No matches'}
          description={
            projects.length === 0
              ? isAdmin
                ? 'Create your first project to start tracking work.'
                : "You haven't been added to any project yet. Once an admin adds you, your project will appear here."
              : 'Try a different search or filter.'
          }
          action={
            projects.length === 0 && isAdmin ? (
              <Button onClick={() => setCreateOpen(true)} leftIcon={<Plus className="size-4" />}>
                New project
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => {
            const owner =
              typeof project.owner === 'object' ? (project.owner as UserRef) : null;
            return (
              <Link key={project._id} to={`/projects/${project._id}`}>
                <Card className="h-full transition hover:border-brand-300 hover:shadow-md">
                  <CardBody className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
                        {project.name}
                      </h3>
                      <Badge tone={statusToTone[project.status]}>
                        {project.status}
                      </Badge>
                    </div>
                    <p className="line-clamp-2 min-h-[2.5rem] text-sm text-slate-500">
                      {project.description || 'No description provided.'}
                    </p>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="flex items-center gap-2">
                        {owner ? (
                          <>
                            <Avatar name={owner.name} src={owner.avatarUrl} size="xs" />
                            <span className="text-xs text-slate-500">
                              {owner.name}
                            </span>
                          </>
                        ) : null}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatDate(project.updatedAt)}
                      </span>
                    </div>
                  </CardBody>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages} · {filtered.length} project
            {filtered.length === 1 ? '' : 's'}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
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

      <ProjectFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSuccess={(p) => setProjects((prev) => [p, ...prev])}
      />
    </div>
  );
};
