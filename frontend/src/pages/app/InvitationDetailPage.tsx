import { Check, Heart, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { InvitationView } from '@/types/matching';

export default function InvitationDetailPage() {
  const navigate = useNavigate();
  const { invitationId } = useParams();
  const [invitation, setInvitation] = useState<InvitationView | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!invitationId) return;
    matchingService
      .getInvitation(invitationId)
      .then(setInvitation)
      .catch((caught) => setError(toApiError(caught).message));
  }, [invitationId]);

  const respond = async (action: 'accept' | 'decline') => {
    if (!invitationId) return;
    setLoading(true);
    try {
      const next =
        action === 'accept'
          ? await matchingService.acceptInvitation(invitationId)
          : await matchingService.declineInvitation(invitationId);
      setInvitation(next);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  if (!invitation && !error) return <PageLoader kind="detail" label="Loading invitation…" />;

  const partner = invitation?.partner;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appInvitations)} />
        <h1 className="text-2xl font-bold">
          {invitation?.status === 'accepted'
            ? 'Match confirmed'
            : invitation?.status === 'declined'
              ? 'Invitation Declined'
              : 'Invitation'}
        </h1>
      </div>

      {invitation?.status === 'accepted' && partner && (
        <section className="rounded-card bg-primary-soft p-6 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
            <Heart className="size-6" aria-hidden />
          </span>
          <h2 className="mt-3 text-2xl font-bold">You’re travelling together</h2>
          <p className="mt-2 text-sm text-ink-muted">
            You and {partner.name} are matched for this ride. Coordinate the group before anyone books a cab.
          </p>
        </section>
      )}

      {invitation?.status === 'declined' && partner && (
        <section className="rounded-card bg-danger-soft p-6 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-danger shadow-sm">
            <X className="size-6" aria-hidden />
          </span>
          <h2 className="mt-3 text-2xl font-bold">Invitation Declined</h2>
          <p className="mt-2 text-sm text-ink-muted">
            This ride invitation was declined. You can find another compatible partner for the same journey.
          </p>
        </section>
      )}

      {invitation?.status === 'pending' && partner && (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <p className="text-sm text-ink-muted">
            {invitation.direction === 'received'
              ? `${partner.name} invited you to share this ride.`
              : `Waiting for ${partner.name} to respond.`}
          </p>
        </section>
      )}

      {partner && (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <Avatar name={partner.name} src={partner.photoDataUrl} className="size-14 text-sm" />
            <div>
              <h2 className="font-semibold">{partner.name}</h2>
              <p className="text-sm text-ink-muted">
                {partner.community === 'university' ? partner.universityName : 'General Community'}
              </p>
            </div>
          </div>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-control bg-field px-3 py-3">
              <dt className="text-ink-muted">Pickup</dt>
              <dd className="font-semibold">{partner.pickup}</dd>
            </div>
            <div className="rounded-control bg-field px-3 py-3">
              <dt className="text-ink-muted">Destination</dt>
              <dd className="font-semibold">{partner.destination}</dd>
            </div>
            <div className="rounded-control bg-field px-3 py-3">
              <dt className="text-ink-muted">Date</dt>
              <dd className="font-semibold">{partner.date}</dd>
            </div>
            <div className="rounded-control bg-field px-3 py-3">
              <dt className="text-ink-muted">Departure</dt>
              <dd className="font-semibold">{partner.departure}</dd>
            </div>
          </dl>
        </section>
      )}

      {invitation?.status === 'pending' && invitation.direction === 'received' && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Button loading={loading} onClick={() => void respond('accept')}>
            <Check className="size-5" aria-hidden />
            Accept invitation
          </Button>
          <Button variant="secondary" loading={loading} onClick={() => void respond('decline')}>
            Decline
          </Button>
        </div>
      )}

      {invitation?.status === 'accepted' && (
        <Button
          onClick={() =>
            navigate(invitation.groupId ? paths.appGroup.replace(':groupId', invitation.groupId) : paths.appTrips)
          }
        >
          Open travel group
        </Button>
      )}

      {invitation?.status === 'declined' && (
        <Button onClick={() => navigate(paths.appFind)}>Find new match</Button>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
