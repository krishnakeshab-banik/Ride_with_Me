import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import type { GroupSummary } from '@/types/group';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

export default function GroupsPage() {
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
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">My Trips</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Travel groups</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">
          A group appears here after a ride invitation is accepted. Fare splitting comes later.
        </p>
      </div>

      {loading ? (
        <PageLoader kind="cards" label="Loading groups…" />
      ) : groups.length === 0 ? (
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="text-xl font-bold">No travel group yet</h2>
          <p className="mt-2 text-ink-muted">Accept an invitation or wait for a partner to accept yours.</p>
          <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appInvitations)}>
            Open invitations
          </Button>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {groups.map((group) => (
            <article key={group.id} className="rounded-card bg-surface p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{group.name}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {group.pickup} → {group.destination}
                  </p>
                </div>
                <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                  {group.status === 'confirmed' ? 'Confirmed' : 'Forming'}
                </span>
              </div>
              <p className="mt-3 text-sm text-ink-muted">
                {formatTripDate(group.date)} · {formatTripTime(group.departure)} · {group.confirmedCount} confirmed ·{' '}
                {group.seatsLeft} seat{group.seatsLeft === 1 ? '' : 's'} left
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Button onClick={() => navigate(paths.appGroup.replace(':groupId', group.id))}>
                  {group.status === 'confirmed' ? 'Group details' : 'Group formation'}
                </Button>
                <Button variant="secondary" onClick={() => navigate(paths.appGroupChat.replace(':groupId', group.id))}>
                  Open chat
                </Button>
              </div>
            </article>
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
