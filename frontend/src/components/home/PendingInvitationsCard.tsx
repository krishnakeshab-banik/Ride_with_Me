import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { InvitationView } from '@/types/matching';

interface PendingInvitationsCardProps {
  invitations: InvitationView[];
  loading: boolean;
  failed: boolean;
  onChanged: (invitation: InvitationView) => void;
}

export function PendingInvitationsCard({ invitations, loading, failed, onChanged }: PendingInvitationsCardProps) {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string>();
  const [error, setError] = useState<string>();
  const pending = invitations.filter((invitation) => invitation.direction === 'received' && invitation.status === 'pending');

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
    <HomePanel title="Pending invitations" actionLabel="See all" actionTo={paths.appInvitations} delayMs={110}>
      {loading ? (
        <p className="text-sm text-ink-muted">Loading invitations…</p>
      ) : failed ? (
        <p className="text-sm text-ink-muted">Invitations could not load.</p>
      ) : pending.length === 0 ? (
        <p className="text-sm text-ink-muted">No pending invitations.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {pending.slice(0, 2).map((invitation) => (
            <li key={invitation.id} className="rounded-control bg-field px-3 py-3">
              <button
                type="button"
                className="flex w-full items-start gap-3 text-left"
                onClick={() => navigate(paths.appInvitation.replace(':invitationId', invitation.id))}
              >
                <Avatar name={invitation.partner.name} src={invitation.partner.photoDataUrl} className="size-10 text-xs" />
                <span className="min-w-0">
                  <span className="block font-semibold">{invitation.partner.name}</span>
                  <span className="block text-sm text-ink-muted">
                    {invitation.partner.pickup} → {invitation.partner.destination}
                  </span>
                </span>
              </button>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button className="h-10 text-sm" loading={busyId === invitation.id} onClick={() => void respond(invitation.id, 'accept')}>
                  Accept
                </Button>
                <Button
                  className="h-10 text-sm"
                  variant="secondary"
                  loading={busyId === invitation.id}
                  onClick={() => void respond(invitation.id, 'decline')}
                >
                  Decline
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </HomePanel>
  );
}
