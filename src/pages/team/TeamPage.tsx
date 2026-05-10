import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { dashboardApi } from '../../api/dashboard.api';
import { Avatar } from '../../components/Avatar';
import { Card, CardBody } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { PageHeader } from '../../components/PageHeader';
import { PageSpinner } from '../../components/Spinner';
import type { User } from '../../types';

export const TeamPage = () => {
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    dashboardApi
      .team()
      .then(setEmployees)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return employees.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()),
    );
  }, [employees, search]);

  if (loading) return <PageSpinner />;

  return (
    <div>
      <PageHeader
        title="Team"
        subtitle="View any employee's work and dashboard."
      />

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search className="size-4" />}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title={employees.length === 0 ? 'No employees yet' : 'No matches'}
          description={
            employees.length === 0
              ? 'Once employees sign up they will appear here.'
              : 'Try a different search.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((u) => (
            <Link key={u._id} to={`/team/${u._id}`}>
              <Card className="transition hover:border-brand-300 hover:shadow-md">
                <CardBody className="flex items-center gap-3 p-5">
                  <Avatar name={u.name} src={u.avatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {u.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">{u.email}</p>
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
