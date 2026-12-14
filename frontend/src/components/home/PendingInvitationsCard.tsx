import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { SkeletonGroup } from '@/components/ui/Skeleton';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { AppNotification } from '@/types/discovery';
import type { InvitationView } from '@/types/matching';
import type { ActivityTarget } from '@/utils/homeActivity';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

interface PendingInvitationsCardProps {
  invitations: InvitationView[];
  loading: boolean;
  failed: boolean;
  onChanged: (invitation: InvitationView) => void;
  activity?: Array<AppNotification & { target: ActivityTarget }>;
  activityLoading?: boolean;
  activityFailed?: boolean;
}

export function PendingInvitationsCard({
  invitations,
  loading,
  failed,
  onChanged,
  activity,
  activityLoading = false,
  activityFailed = false,
}: PendingInvitationsCardProps) {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string>();
  const [busyAction, setBusyAction] = useState<'accept' | 'decline'>();
  const [error, setError] = useState<string>();
  const pending = invitations.filter((invitation) => invitation.direction === 'received' && invitation.status === 'pending');
  const invitation = pending[0];
  const recentActivity = activity?.slice(0, 2) ?? [];

  const respond = async (invitationId: string, action: 'accept' | 'decline') => {
    setBusyId(invitationId);
    setBusyAction(action);
    setError(undefined);
    try {
      const next =
        action === 'accept'
          ? await matchingService.acceptInvitation(invitationId)
          : await matchingService.declineInvitation(invitationId);
      onChanged(next);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setBusyId(undefined);
      setBusyAction(undefined);
    }
  };

  return (
    <HomePanel title="Pending invitations" actionLabel="View All" actionTo={paths.appInvitations} delayMs={110}>
      {loading ? (
        <div role="status" aria-label="Loading invitations…">
          <SkeletonGroup kind="list" />
        </div>
      ) : failed ? (
        <p className="text-sm text-ink-muted">Invitations could not load.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">
            {pending.length} pending {pending.length === 1 ? 'invitation' : 'invitations'}
          </p>
          {invitation ? (
            <div className="rounded-control bg-field px-3 py-2.5">
              <button
                type="button"
                className="flex w-full items-start gap-2.5 text-left"
                onClick={() => navigate(paths.appInvitation.replace(':invitationId', invitation.id))}
              >
                <Avatar name={invitation.partner.name} src={invitation.partner.photoDataUrl} className="size-9 text-xs" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{invitation.partner.name}</span>
                  <span className="mt-0.5 block text-xs text-ink-muted">{invitation.partner.destination}</span>
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    {formatTripDate(invitation.partner.date)} · {formatTripTime(invitation.partner.departure)}
                  </span>
                </span>
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button
                  className="h-9 text-sm"
                  loading={busyId === invitation.id && busyAction === 'accept'}
                  disabled={busyId === invitation.id}
                  onClick={() => void respond(invitation.id, 'accept')}
                >
                  Accept
                </Button>
                <Button
                  className="h-9 text-sm"
                  variant="secondary"
                  loading={busyId === invitation.id && busyAction === 'decline'}
                  disabled={busyId === invitation.id}
                  onClick={() => void respond(invitation.id, 'decline')}
                >
                  Decline
                </Button>
              </div>
            </div>
          ) : (
            <div className="rounded-control bg-field px-3 py-3">
              <p className="text-sm font-semibold">No pending invitations</p>
              <p className="mt-0.5 text-xs text-ink-muted">New travel invitations will show up here.</p>
            </div>
          )}
        </div>
      )}

      {activity !== undefined ? (
        <div className="mt-2 min-h-0">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-ink-muted">Recent activity</p>
            <Link to={paths.appNotifications} className="text-xs font-semibold text-primary transition hover:text-primary-hover">
              See all
            </Link>
          </div>
          {activityLoading ? (
            <div role="status" aria-label="Loading activity…">
              <SkeletonGroup kind="list" />
            </div>
          ) : activityFailed ? (
            <p className="text-sm text-ink-muted">Activity could not load.</p>
          ) : recentActivity.length === 0 ? (
            <p className="text-sm text-ink-muted">No travel updates yet.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {recentActivity.map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.target.to}
                    className="flex items-start gap-2 rounded-control px-1 py-1 transition hover:bg-primary-soft/60"
                  >
                    <Avatar name={item.target.avatarName ?? item.title} src={item.target.avatarSrc} className="size-8 text-xs" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-semibold">{item.title}</span>
                        {item.isNew ? (
                          <span className="rounded-full bg-primary-soft px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                            Unread
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 line-clamp-1 block text-xs text-ink-muted">{item.body}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </HomePanel>
  );
}
