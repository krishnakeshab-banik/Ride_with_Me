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
  const [error, setError] = useState<string>();
  const pending = invitations.filter((invitation) => invitation.direction === 'received' && invitation.status === 'pending');
  const combined = activity !== undefined;
  const recentActivity = activity?.slice(0, 2) ?? [];

  const respond = async (invitationId: string, action: 'accept' | 'decline') => {
    setBusyId(invitationId);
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
    }
  };

  return (
    <HomePanel
      title={combined ? 'Invitations & activity' : 'Pending invitations'}
      actionLabel="See all"
      actionTo={combined ? paths.appNotifications : paths.appInvitations}
      delayMs={110}
      className={combined ? 'min-h-0' : undefined}
    >
      {loading ? (
        <div role="status" aria-label="Loading invitations…">
          <SkeletonGroup kind="list" />
        </div>
      ) : failed ? (
        <p className="text-sm text-ink-muted">Invitations could not load.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <Link to={paths.appInvitations} className="text-sm font-semibold text-ink transition hover:text-primary">
            {pending.length} pending {pending.length === 1 ? 'invitation' : 'invitations'}
          </Link>
          {pending.slice(0, 1).map((invitation) => (
            <div key={invitation.id} className="rounded-control bg-field px-3 py-2">
              <button
                type="button"
                className="flex w-full items-start gap-2 text-left"
                onClick={() => navigate(paths.appInvitation.replace(':invitationId', invitation.id))}
              >
                <Avatar name={invitation.partner.name} src={invitation.partner.photoDataUrl} className="size-8 text-xs" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{invitation.partner.name}</span>
                  <span className="block truncate text-xs text-ink-muted">
                    {invitation.partner.pickup} → {invitation.partner.destination}
                  </span>
                </span>
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button className="h-9 text-sm" loading={busyId === invitation.id} onClick={() => void respond(invitation.id, 'accept')}>
                  Accept
                </Button>
                <Button
                  className="h-9 text-sm"
                  variant="secondary"
                  loading={busyId === invitation.id}
                  onClick={() => void respond(invitation.id, 'decline')}
                >
                  Decline
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {combined ? (
        <div className="mt-2 min-h-0">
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
