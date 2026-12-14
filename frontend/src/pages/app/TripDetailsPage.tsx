import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { RouteMap } from '@/components/illustrations/RouteMap';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { tripService } from '@/services/tripService';
import type { TripView } from '@/types/trip';
import { formatInr } from '@/utils/fareFormat';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

const statusCopy: Record<TripView['status'], string> = {
  upcoming: 'Upcoming trip',
  ongoing: 'Trip in progress',
  completed: 'Trip completed',
  cancelled: 'Trip cancelled',
};

export default function TripDetailsPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [trip, setTrip] = useState<TripView | null>(null);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!groupId) return;
    tripService
      .getTrip(groupId)
      .then(setTrip)
      .catch((caught) => setError(toApiError(caught).message));
  }, [groupId]);

  const run = async (action: () => Promise<TripView>) => {
    setLoading(true);
    setError(undefined);
    try {
      setTrip(await action());
      setCancelling(false);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  if (!trip && !error) return <PageLoader kind="detail" label="Loading trip…" />;
  if (!trip) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appTrips)} />
        <div>
          <h1 className="text-2xl font-bold">Trip Details</h1>
          <p className="text-sm text-ink-muted">{trip.name}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="flex flex-col gap-5">
          <section className="overflow-hidden rounded-card bg-surface shadow-sm">
            <RouteMap className="h-48 w-full" />
            <div className="p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">{statusCopy[trip.status]}</p>
              <p className="mt-2 font-semibold">
                {trip.pickup} → {trip.destination}
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                {formatTripDate(trip.date)} · {formatTripTime(trip.departure)} · {trip.travellers} travellers
              </p>
              {trip.cancelReason && <p className="mt-3 text-sm text-danger">{trip.cancelReason}</p>}
            </div>
          </section>

          <section className="rounded-card bg-surface p-5 shadow-sm">
            <h2 className="font-bold">Journey</h2>
            <ol className="mt-3 flex flex-col gap-3 text-sm">
              <li className="rounded-control bg-field px-3 py-3">
                <p className="font-semibold">Group confirmed</p>
                <p className="text-ink-muted">Travellers are ready for this ride.</p>
              </li>
              <li className="rounded-control bg-field px-3 py-3">
                <p className="font-semibold">{trip.status === 'upcoming' ? 'Waiting to start' : 'Trip started'}</p>
                <p className="text-ink-muted">Pickup at {trip.pickup}</p>
              </li>
              <li className="rounded-control bg-field px-3 py-3">
                <p className="font-semibold">{trip.status === 'completed' ? 'Arrived' : 'Destination'}</p>
                <p className="text-ink-muted">{trip.destination}</p>
              </li>
            </ol>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="rounded-card bg-surface p-5 shadow-sm">
            <h2 className="font-bold">Travellers</h2>
            <div className="mt-3 flex flex-col gap-3">
              {trip.members.map((member) => (
                <div key={member.userId} className="flex items-center gap-3">
                  <Avatar name={member.name} src={member.photoDataUrl} className="size-11 text-sm" />
                  <div>
                    <p className="font-semibold">{member.isYou ? `${member.name} (You)` : member.name}</p>
                    <p className="text-sm text-ink-muted">
                      {member.amount === null ? 'Share not set' : `${formatInr(member.amount)} · ${member.paid ? 'Paid' : 'Pending'}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {trip.fare !== null && (
            <section className="rounded-card bg-primary-soft p-5">
              <p className="text-sm text-ink-muted">Total fare</p>
              <p className="text-3xl font-bold">{formatInr(trip.fare)}</p>
              <p className="mt-1 text-sm text-ink-muted">
                {trip.paidCount} paid · {trip.pendingCount} pending
              </p>
            </section>
          )}
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {trip.canStart && (
          <Button loading={loading} onClick={() => void run(() => tripService.startTrip(trip.groupId))}>
            Start trip
          </Button>
        )}
        {trip.canComplete && (
          <Button loading={loading} onClick={() => void run(() => tripService.completeTrip(trip.groupId))}>
            Complete trip
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate(paths.appTripSplit.replace(':groupId', trip.groupId))}>
          {trip.fare === null ? 'Set up fare split' : 'Open fare split'}
        </Button>
        {trip.canRate && (
          <Button onClick={() => navigate(paths.appTripRate.replace(':groupId', trip.groupId))}>Rate travellers</Button>
        )}
        <Button variant="secondary" onClick={() => navigate(paths.appGroup.replace(':groupId', trip.groupId))}>
          Group details
        </Button>
        {trip.canCancel && (
          <Button variant="secondary" onClick={() => setCancelling((open) => !open)}>
            Cancel trip
          </Button>
        )}
      </div>

      {cancelling && (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <TextField
            label="Cancellation reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Plans changed"
          />
          <Button
            className="mt-4"
            loading={loading}
            onClick={() => void run(() => tripService.cancelTrip(trip.groupId, reason))}
          >
            Confirm cancellation
          </Button>
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
