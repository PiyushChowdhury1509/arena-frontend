import { useEffect, useState } from 'react';
import { Trash2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../components/Button';
import { Modal } from '../../components/Modal';
import { Select } from '../../components/Select';
import { Avatar } from '../../components/Avatar';
import { RoleBadge } from '../../components/Badge';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { Spinner } from '../../components/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { Input } from '../../components/Input';
import { projectsApi } from '../../api/projects.api';
import { extractError } from '../../api/client';
import { ProjectRole } from '../../constants/enums';
import type { ProjectMember, User } from '../../types';

interface Props {
  projectId: string;
  canManage: boolean;
}

export const MembersTab = ({ projectId, canManage }: Props) => {
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [removeUser, setRemoveUser] = useState<ProjectMember | null>(null);

  const refresh = () =>
    projectsApi.listMembers(projectId).then(setMembers);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  const updateRole = async (userId: string, role: ProjectRole) => {
    try {
      await projectsApi.updateMemberRole(projectId, userId, role);
      toast.success('Role updated');
      refresh();
    } catch (err) {
      toast.error(extractError(err));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      {canManage && (
        <div className="mb-4 flex justify-end">
          <Button leftIcon={<UserPlus className="size-4" />} onClick={() => setAddOpen(true)}>
            Add member
          </Button>
        </div>
      )}

      {members.length === 0 ? (
        <EmptyState
          title="No members yet"
          description="Add team members to collaborate on this project."
          icon={<UserPlus className="size-6" />}
        />
      ) : (
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {members.map((m) => (
            <li
              key={m._id}
              className="flex items-center justify-between gap-3 p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={m.user.name} src={m.user.avatarUrl} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {m.user.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {m.user.email}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canManage && m.role !== ProjectRole.OWNER ? (
                  <Select
                    value={m.role}
                    onChange={(e) =>
                      updateRole(m.user._id, e.target.value as ProjectRole)
                    }
                    className="h-9 text-sm"
                  >
                    <option value={ProjectRole.MANAGER}>Manager</option>
                    <option value={ProjectRole.MEMBER}>Member</option>
                    <option value={ProjectRole.VIEWER}>Viewer</option>
                  </Select>
                ) : (
                  <RoleBadge role={m.role} />
                )}
                {canManage && m.role !== ProjectRole.OWNER && (
                  <button
                    type="button"
                    onClick={() => setRemoveUser(m)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove member"
                  >
                    <Trash2 className="size-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <AddMemberModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        projectId={projectId}
        existingUserIds={members.map((m) => m.user._id)}
        onAdded={() => {
          refresh();
          setAddOpen(false);
        }}
      />

      <ConfirmDialog
        open={!!removeUser}
        onClose={() => setRemoveUser(null)}
        onConfirm={async () => {
          if (!removeUser) return;
          try {
            await projectsApi.removeMember(projectId, removeUser.user._id);
            toast.success('Member removed');
            refresh();
          } catch (err) {
            toast.error(extractError(err));
          }
        }}
        title="Remove member?"
        description={
          removeUser
            ? `${removeUser.user.name} will lose access to this project.`
            : ''
        }
        confirmLabel="Remove"
        destructive
      />
    </div>
  );
};

interface AddMemberModalProps {
  open: boolean;
  onClose: () => void;
  projectId: string;
  existingUserIds: string[];
  onAdded: () => void;
}

const AddMemberModal = ({
  open,
  onClose,
  projectId,
  onAdded,
}: AddMemberModalProps) => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<ProjectRole>(ProjectRole.MEMBER);
  const [adding, setAdding] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setUnauthorized(false);
    projectsApi
      .listAvailableMembers(projectId)
      .then(setUsers)
      .catch(() => setUnauthorized(true))
      .finally(() => setLoading(false));
  }, [open, projectId]);

  const candidates = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  const add = async (userId: string) => {
    setAdding(userId);
    try {
      await projectsApi.addMember(projectId, userId, role);
      toast.success('Member added');
      onAdded();
    } catch (err) {
      toast.error(extractError(err));
    } finally {
      setAdding(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add member"
      description="Employees who aren't already on another project. Admins are also listed."
      size="lg"
    >
      {unauthorized ? (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          You don't have permission to add members to this project.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
            <Input
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={role} onChange={(e) => setRole(e.target.value as ProjectRole)}>
              <option value={ProjectRole.MANAGER}>Manager</option>
              <option value={ProjectRole.MEMBER}>Member</option>
              <option value={ProjectRole.VIEWER}>Viewer</option>
            </Select>
          </div>
          {loading ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : candidates.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No available users. Employees can only belong to one project at a time.
            </p>
          ) : (
            <ul className="max-h-72 divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
              {candidates.map((u) => (
                <li
                  key={u._id}
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={u.name} src={u.avatarUrl} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {u.name}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {u.email}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => add(u._id)}
                    loading={adding === u._id}
                  >
                    Add
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </Modal>
  );
};
