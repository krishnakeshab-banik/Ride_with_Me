import { useNavigate } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { paths } from '@/routes/paths';
import type { TripStatus, TripSummary } from '@/types/trip';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

const statusLabel: Record<TripStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

interface UpcomingTripsCardProps {
  trip: TripSummary | null;
  extraCount: number;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
}

export function UpcomingTripsCard({ trip, extraCount, loading, failed, onRetry }: UpcomingTripsCardProps) {
  const navigate = useNavigate();

  return (
    <HomePanel title="Upcoming trip" delayMs={80}>
      {loading ? (
        <div className="rounded-control bg-field px-3 py-3" role="status" aria-label="Loading trips…">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-2 h-3 w-full" />
          <Skeleton className="mt-2 h-2.5 w-2/3" />
        </div>
      ) : failed ? (
        <div className="rounded-control bg-field px-3 py-3">
          <p className="text-sm text-ink-muted">Trips are unavailable right now. You can retry or open the trips page.</p>
          <Button className="mt-3 h-11 text-sm" variant="secondary" onClick={onRetry}>
            Retry
          </Button>
        </div>
      ) : !trip ? (
        <div className="rounded-control bg-field px-3 py-3">
          <p className="text-sm font-semibold">No upcoming trip</p>
          <p className="mt-0.5 text-xs text-ink-muted">A trip appears here after a travel group is confirmed.</p>
          <Button
            className="mt-3 h-10 text-sm"
            variant="secondary"
            onClick={() => document.getElementById('journey-pickup')?.focus()}
          >
            Plan a journey
          </Button>
        </div>
      ) : (
        <div className="rounded-control bg-field px-3 py-2.5">
          <button
            type="button"
            onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))}
            className="w-full text-left"
          >
            <span className="flex items-start justify-between gap-2">
              <span className="min-w-0 text-sm font-semibold">{trip.destination}</span>
              <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                {statusLabel[trip.status]}
              </span>
            </span>
            <span className="mt-1 block text-xs text-ink-muted">
              {formatTripDate(trip.date)} · {formatTripTime(trip.departure)}
            </span>
            <span className="mt-1 block text-xs text-ink-muted">
              {trip.pickup} → {trip.destination}
            </span>
            {extraCount > 0 ? (
              <span className="mt-2 block text-xs font-semibold text-primary">
                {extraCount} more upcoming {extraCount === 1 ? 'trip' : 'trips'}
              </span>
            ) : null}
          </button>
          <Button
            className="mt-2.5 h-10 text-sm"
            variant="secondary"
            onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))}
          >
            View Trip
          </Button>
        </div>
      )}
    </HomePanel>
  );
}
