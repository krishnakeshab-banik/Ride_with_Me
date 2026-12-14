import { Clock3, MapPin, Navigation, Users } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { CommunityBadge } from '@/components/ui/CommunityBadge';
import { paths } from '@/routes/paths';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { CommunityKind } from '@/components/ui/CommunityBadge';
import { formatInr } from '@/utils/fareFormat';

export interface LeavingRide {
  id: string;
  name: string;
  photoDataUrl: string | null;
  pickup: string;
  destination: string;
  departureLabel: string;
  seats: number;
  community: CommunityKind;
  verified: boolean;
  estimatedShare: number;
  requestId?: string;
  groupId?: string;
}

interface LeavingSoonListProps {
  rides: LeavingRide[];
  onNeedRequest: () => Promise<void>;
}

export function LeavingSoonList({ rides, onNeedRequest }: LeavingSoonListProps) {
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState<string>();
  const [status, setStatus] = useState<Record<string, string>>({});

  const joinRide = async (ride: LeavingRide) => {
    setBusyId(ride.id);
    try {
      await onNeedRequest();
      if (ride.requestId) {
        await matchingService.sendInvitation(ride.requestId);
        setStatus((current) => ({ ...current, [ride.id]: 'Invitation sent. Waiting for a response.' }));
        return;
      }
      if (ride.groupId) {
        navigate(paths.appGroup.replace(':groupId', ride.groupId));
        return;
      }
      navigate(paths.appPartners);
    } catch (caught) {
      setStatus((current) => ({ ...current, [ride.id]: toApiError(caught).message }));
    } finally {
      setBusyId(undefined);
    }
  };

  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {rides.map((ride) => (
        <li key={ride.id} className="rounded-card border border-line bg-surface p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <Avatar name={ride.name} src={ride.photoDataUrl} className="size-12 text-sm" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{ride.name}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-sm text-ink-muted">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                    <span>{ride.pickup}</span>
                  </p>
                  <p className="mt-0.5 flex items-start gap-1.5 text-sm text-ink-muted">
                    <Navigation className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                    <span>{ride.destination}</span>
                  </p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-primary">Est. {formatInr(ride.estimatedShare)} / seat</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {ride.verified ? <CommunityBadge kind="university" /> : <CommunityBadge kind={ride.community} />}
                <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                  <Clock3 className="size-3.5" aria-hidden />
                  {ride.departureLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-field px-2 py-0.5 text-xs font-medium text-ink">
                  <Users className="size-3.5 text-primary" aria-hidden />
                  {ride.seats} {ride.seats === 1 ? 'seat' : 'seats'} open
                </span>
              </div>
            </div>
          </div>
          <Button className="mt-3 h-11 text-sm" loading={busyId === ride.id} onClick={() => void joinRide(ride)}>
            Join Ride
          </Button>
          {status[ride.id] ? <p className="mt-2 text-sm text-ink-muted">{status[ride.id]}</p> : null}
        </li>
      ))}
    </ul>
  );
}
