import { useEffect, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { tasksApi, type TaskFilter } from '../../api/tasks.api';
import { projectsApi } from '../../api/projects.api';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import { Select } from '../../components/Select';
import { TaskRow } from '../../features/tasks/TaskRow';
import { TaskFormModal } from '../../features/tasks/TaskFormModal';
import {
  TaskPriority,
  TaskPriorityLabel,
  TaskStatus,
  TaskStatusLabel,
} from '../../constants/enums';
import type { Project, Task } from '../../types';

export const TasksListPage = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const [filters, setFilters] = useState<TaskFilter>({
    page: 1,
    limit: 15,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  });
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    projectsApi.list().then(setProjects).catch(() => undefined);
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    tasksApi
      .list(filters)
      .then((res) => {
        if (!alive) return;
        setTasks(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [filters]);

  // debounce search
  useEffect(() => {
    const id = setTimeout(() => {
      setFilters((f) => ({
        ...f,
        page: 1,
        search: searchInput || undefined,
      }));
    }, 300);
    return () => clearTimeout(id);
  }, [searchInput]);

  const updateFilter = <K extends keyof TaskFilter>(key: K, value: TaskFilter[K]) => {
    setFilters((f) => ({ ...f, page: 1, [key]: value }));
  };

  return (
    <div>
      <PageHeader
        title="Tasks"
        subtitle="Browse and filter tasks across all your projects."
        actions={
          <Button
            leftIcon={<Plus className="size-4" />}
            onClick={() => setCreateOpen(true)}
            disabled={projects.length === 0}
            title={
              projects.length === 0
                ? 'Create or join a project before creating tasks'
                : undefined
            }
          >
            New task
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Input
            placeholder="Search by title or description…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            leftIcon={<Search className="size-4" />}
          />
        </div>
        <Select
          value={filters.projectId ?? ''}
          onChange={(e) => updateFilter('projectId', e.target.value || undefined)}
        >
          <option value="">All projects</option>
          {projects.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </Select>
        <Select
          value={(filters.status as string) ?? ''}
          onChange={(e) =>
            updateFilter('status', (e.target.value as TaskStatus) || undefined)
          }
        >
          <option value="">Any status</option>
          {Object.values(TaskStatus).map((s) => (
            <option key={s} value={s}>
              {TaskStatusLabel[s]}
            </option>
          ))}
        </Select>
        <Select
          value={(filters.priority as string) ?? ''}
          onChange={(e) =>
            updateFilter('priority', (e.target.value as TaskPriority) || undefined)
          }
        >
          <option value="">Any priority</option>
          {Object.values(TaskPriority).map((p) => (
            <option key={p} value={p}>
              {TaskPriorityLabel[p]}
            </option>
          ))}
        </Select>
      </div>

      {loading ? (
        <PageSpinner />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Try changing filters, or create a new task."
        />
      ) : (
        <>
          <div className="space-y-2">
            {tasks.map((t) => (
              <TaskRow key={t._id} task={t} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Page {filters.page} of {totalPages} · {total} task
                {total === 1 ? '' : 's'}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={(filters.page ?? 1) <= 1}
                  onClick={() =>
                    setFilters((f) => ({ ...f, page: Math.max(1, (f.page ?? 1) - 1) }))
                  }
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={(filters.page ?? 1) >= totalPages}
                  onClick={() =>
                    setFilters((f) => ({
                      ...f,
                      page: Math.min(totalPages, (f.page ?? 1) + 1),
                    }))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <TaskFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projects={projects}
        onSuccess={() => {
          setCreateOpen(false);
          // refresh list
          tasksApi.list(filters).then((res) => {
            setTasks(res.items);
            setTotal(res.total);
            setTotalPages(res.totalPages);
          });
        }}
      />
    </div>
  );
};
