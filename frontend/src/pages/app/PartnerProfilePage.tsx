import { Clock3, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { InvitationView, PartnerCandidate } from '@/types/matching';

export default function PartnerProfilePage() {
  const navigate = useNavigate();
  const { requestId } = useParams();
  const [partner, setPartner] = useState<PartnerCandidate | null>(null);
  const [invitation, setInvitation] = useState<InvitationView | null>(null);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!requestId) return;
    matchingService
      .getPartner(requestId)
      .then(setPartner)
      .catch((caught) => setError(toApiError(caught).message));
    matchingService
      .listInvitations()
      .then((inbox) => {
        const matches = [...inbox.sent, ...inbox.received].filter((item) => item.partner.requestId === requestId);
        setInvitation(matches.find((item) => item.status === 'accepted') ?? matches[0] ?? null);
      })
      .catch(() => undefined);
  }, [requestId]);

  const connect = async () => {
    if (!partner) return;
    setLoading(true);
    try {
      const next = await matchingService.sendInvitation(partner.requestId);
      const inbox = await matchingService.listInvitations();
      setInvitation(inbox.sent.find((item) => item.id === next.id) ?? null);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(-1)} />
        <h1 className="text-2xl font-bold">Student Profile</h1>
      </div>

      {partner && (
        <>
          <section className="rounded-card bg-surface p-5 shadow-sm">
            <div className="flex items-start gap-4">
              <Avatar name={partner.name} src={partner.photoDataUrl} className="size-20 text-xl" />
              <div>
                <h2 className="text-2xl font-semibold">{partner.name}</h2>
                <p className="mt-1 text-sm text-ink-muted">
                  {partner.community === 'university' ? partner.universityName : 'General Community'}
                </p>
                <div className="mt-3">
                  {partner.universityVerified ? (
                    <CommunityBadge kind="university" />
                  ) : partner.community === 'general' ? (
                    <CommunityBadge kind="general" />
                  ) : null}
                </div>
              </div>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {partner.matchPercent > 0 && (
                <div className="rounded-control bg-field px-3 py-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Match</p>
                  <p className="mt-1 text-lg font-bold">{partner.matchPercent}%</p>
                </div>
              )}
              <div className="rounded-control bg-field px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Route</p>
                <p className="mt-1 font-semibold">{partner.routeCompatibility === 'same_route' ? 'Same route' : 'Similar route'}</p>
              </div>
              <div className="rounded-control bg-field px-3 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Seats</p>
                <p className="mt-1 font-semibold">{partner.seatsAvailable} available</p>
              </div>
            </div>
          </section>

          <section className="rounded-card bg-surface p-5 shadow-sm">
            <h3 className="text-lg font-semibold">Travel preferences</h3>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded-control bg-field px-3 py-3">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <MapPin className="size-4 text-primary" aria-hidden />
                  Pickup
                </dt>
                <dd className="mt-1 font-semibold">{partner.pickup}</dd>
              </div>
              <div className="rounded-control bg-field px-3 py-3">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <MapPin className="size-4 text-primary" aria-hidden />
                  Destination
                </dt>
                <dd className="mt-1 font-semibold">{partner.destination}</dd>
              </div>
              <div className="rounded-control bg-field px-3 py-3">
                <dt className="flex items-center gap-2 text-ink-muted">
                  <Clock3 className="size-4 text-primary" aria-hidden />
                  Departure
                </dt>
                <dd className="mt-1 font-semibold">
                  {partner.date} · {partner.departure}
                </dd>
              </div>
              <div className="rounded-control bg-field px-3 py-3">
                <dt className="text-ink-muted">Distance from your pickup</dt>
                <dd className="mt-1 font-semibold">
                  {partner.pickupDistanceKm === null ? 'Not available until locations can be measured' : `${partner.pickupDistanceKm} km`}
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-control bg-primary-soft px-3 py-3 text-sm text-ink-muted">
              Connecting sends a ride invitation. A group is formed only after the invitation is accepted.
            </p>
          </section>

          {invitation?.status === 'accepted' ? (
            <Button
              onClick={() =>
                navigate(
                  invitation.groupId
                    ? paths.appGroup.replace(':groupId', invitation.groupId)
                    : paths.appInvitation.replace(':invitationId', invitation.id),
                )
              }
            >
              View match
            </Button>
          ) : (
            <Button loading={loading} disabled={invitation?.status === 'pending'} onClick={() => void connect()}>
              {invitation?.status === 'pending' ? 'Invitation sent' : 'Connect'}
            </Button>
          )}
        </>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {!partner && !error && <PageLoader kind="profile" label="Loading partner profile…" />}
    </div>
  );
}
