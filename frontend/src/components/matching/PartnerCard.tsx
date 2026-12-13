import { Clock3, MapPin } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { InvitationView, PartnerCandidate } from '@/types/matching';

interface PartnerCardProps {
  partner: PartnerCandidate;
  showMatchPercent?: boolean;
  showProfileLink?: boolean;
}

export function PartnerCard({ partner, showMatchPercent = true, showProfileLink = true }: PartnerCardProps) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [invitation, setInvitation] = useState<InvitationView | null>(null);

  useEffect(() => {
    matchingService
      .listInvitations()
      .then((inbox) => {
        const matches = [...inbox.sent, ...inbox.received].filter((item) => item.partner.requestId === partner.requestId);
        setInvitation(matches.find((item) => item.status === 'accepted') ?? matches[0] ?? null);
      })
      .catch(() => undefined);
  }, [partner.requestId]);

  const connect = async () => {
    setLoading(true);
    try {
      const next = await matchingService.sendInvitation(partner.requestId);
      const inbox = await matchingService.listInvitations();
      const saved = inbox.sent.find((item) => item.id === next.id) ?? null;
      setInvitation(saved);
      setStatus('Invitation sent. Waiting for a response.');
    } catch (caught) {
      setStatus(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const connected = invitation?.status === 'pending' || invitation?.status === 'accepted';

  return (
    <article className="rise-in overflow-hidden rounded-card border border-line bg-surface shadow-sm">
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Link to={paths.appPartner.replace(':requestId', partner.requestId)} className="shrink-0">
            <Avatar name={partner.name} src={partner.photoDataUrl} className="size-14 text-sm" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <Link to={paths.appPartner.replace(':requestId', partner.requestId)} className="font-semibold hover:text-primary">
                  {partner.name}
                </Link>
                <p className="text-sm text-ink-muted">
                  {partner.community === 'university' ? partner.universityName : 'General Community'}
                </p>
              </div>
              {showMatchPercent && partner.matchPercent > 0 && (
                <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
                  {partner.matchPercent}% match
                </span>
              )}
            </div>
            {partner.universityVerified && (
              <div className="mt-2">
                <CommunityBadge kind="university" />
              </div>
            )}
            {!partner.universityVerified && partner.community === 'general' && (
              <div className="mt-2">
                <CommunityBadge kind="general" />
              </div>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-control bg-field px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Route</p>
            <p className="mt-1 flex items-start gap-2 text-sm font-semibold">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {partner.pickup} → {partner.destination}
            </p>
          </div>
          <div className="rounded-control bg-field px-3 py-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Departure</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <Clock3 className="size-4 text-primary" aria-hidden />
              {partner.date} · {partner.departure}
            </p>
          </div>
        </div>

        <p className="mt-3 text-sm text-ink-muted">
          {partner.routeCompatibility === 'same_route' ? 'Same route' : 'Similar route'} · {partner.seatsAvailable}{' '}
          {partner.seatsAvailable === 1 ? 'seat' : 'seats'} available
          {partner.pickupDistanceKm !== null ? ` · ${partner.pickupDistanceKm} km from your pickup` : ''}
        </p>
      </div>

      <div className="grid gap-2 border-t border-line p-4 sm:grid-cols-2">
        {showProfileLink && (
          <Button variant="secondary" onClick={() => navigate(paths.appPartner.replace(':requestId', partner.requestId))}>
            View Profile
          </Button>
        )}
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
          <Button loading={loading} disabled={connected} onClick={() => void connect()}>
            {invitation?.status === 'pending' ? 'Invitation sent' : invitation?.status === 'declined' ? 'Connect again' : 'Connect'}
          </Button>
        )}
      </div>
      {status && (
        <p role="status" className="px-4 pb-4 text-sm text-ink-muted">
          {status}{' '}
          {invitation && (
            <Link to={paths.appInvitations} className="font-semibold text-primary">
              Open invitations
            </Link>
          )}
        </p>
      )}
    </article>
  );
}
