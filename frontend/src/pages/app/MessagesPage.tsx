import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import type { GroupSummary } from '@/types/group';
import { formatMessageTime } from '@/utils/tripFormat';

export default function MessagesPage() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    groupService
      .listGroups()
      .then(setGroups)
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Messages</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Group chats</h1>
        <p className="mt-2 text-ink-muted">Chat opens for travellers who have accepted the same ride.</p>
      </div>

      {loading ? (
        <PageLoader kind="list" label="Loading chats…" />
      ) : groups.length === 0 ? (
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="text-xl font-bold">No group chat yet</h2>
          <p className="mt-2 text-ink-muted">A chat starts after a ride invitation is accepted.</p>
          <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appFind)}>
            Find a partner
          </Button>
        </section>
      ) : (
        <div className="grid gap-4">
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => navigate(paths.appGroupChat.replace(':groupId', group.id))}
              className="rounded-card bg-surface p-5 text-left shadow-sm transition hover:bg-primary-soft/40"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-bold">{group.name}</h2>
                {group.lastMessageAt && (
                  <span className="text-xs text-ink-muted">{formatMessageTime(group.lastMessageAt)}</span>
                )}
              </div>
              <p className="mt-2 text-sm text-ink-muted">{group.lastMessage ?? 'No messages yet.'}</p>
            </button>
          ))}
        </div>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
