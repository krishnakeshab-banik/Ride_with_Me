import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { groupService } from '@/services/groupService';
import { tripService } from '@/services/tripService';
import type { GroupSummary } from '@/types/group';
import type { TripStatus, TripSummary } from '@/types/trip';
import { formatInr } from '@/utils/fareFormat';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';
import { cn } from '@/utils/cn';

const tabs: Array<{ id: 'upcoming' | 'completed' | 'cancelled'; label: string }> = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

const statusLabel: Record<TripStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export default function TripsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([tripService.listTrips(), groupService.listGroups()])
      .then(([nextTrips, nextGroups]) => {
        setTrips(nextTrips);
        setGroups(nextGroups.filter((group) => group.status === 'forming'));
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(() => {
    if (tab === 'upcoming') return trips.filter((trip) => trip.status === 'upcoming' || trip.status === 'ongoing');
    return trips.filter((trip) => trip.status === tab);
  }, [tab, trips]);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">My Trips</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">My Trips</h1>
        <p className="mt-2 max-w-2xl text-ink-muted">Upcoming, completed and cancelled rides from your confirmed groups.</p>
      </div>

      {groups.length > 0 && (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h2 className="font-bold">Groups still forming</h2>
          {groups.map((group) => (
            <button
              key={group.id}
              type="button"
              className="mt-3 flex w-full items-center justify-between rounded-control bg-field px-4 py-3 text-left"
              onClick={() => navigate(paths.appGroup.replace(':groupId', group.id))}
            >
              <span>
                <span className="block font-semibold">{group.name}</span>
                <span className="text-sm text-ink-muted">Confirm the group to open the trip.</span>
              </span>
            </button>
          ))}
        </section>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              'h-10 rounded-full border px-4 text-sm font-semibold transition',
              tab === item.id ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface',
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <PageLoader kind="cards" label="Loading trips…" />
      ) : visible.length === 0 ? (
        <section className="rounded-card bg-surface p-6 shadow-sm">
          <h2 className="text-xl font-bold">
            {tab === 'cancelled' ? 'No cancelled trips' : tab === 'completed' ? 'No completed trips' : 'No upcoming trips'}
          </h2>
          <p className="mt-2 text-ink-muted">
            {tab === 'upcoming'
              ? 'A trip appears here after the travel group is confirmed.'
              : 'Trips move here after they are completed or cancelled.'}
          </p>
        </section>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visible.map((trip) => (
            <article key={trip.groupId} className="rounded-card bg-surface p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{trip.name}</h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    {trip.pickup} → {trip.destination}
                  </p>
                </div>
                <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary">
                  {statusLabel[trip.status]}
                </span>
              </div>
              <p className="mt-3 text-sm text-ink-muted">
                {formatTripDate(trip.date)} · {formatTripTime(trip.departure)} · {trip.travellers} travellers
              </p>
              {trip.fare !== null && (
                <p className="mt-2 text-sm font-semibold">
                  Fare {formatInr(trip.fare)}
                  {trip.myShare !== null ? ` · Your share ${formatInr(trip.myShare)}` : ''}
                </p>
              )}
              <Button className="mt-4" onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))}>
                View trip details
              </Button>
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
