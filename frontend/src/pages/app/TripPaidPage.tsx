import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { tripService } from '@/services/tripService';
import type { TripView } from '@/types/trip';
import { formatInr } from '@/utils/fareFormat';

export default function TripPaidPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [trip, setTrip] = useState<TripView | null>(null);

  useEffect(() => {
    if (!groupId) return;
    tripService.getTrip(groupId).then(setTrip).catch(() => undefined);
  }, [groupId]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <section className="rounded-card bg-success-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-success shadow-sm">
          <Check className="size-6" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-bold">Your share is marked paid</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {trip?.myShare !== null && trip?.myShare !== undefined
            ? `${formatInr(trip.myShare)} is recorded for this trip. Payment itself stayed in your UPI app.`
            : 'The payment stayed in your UPI app. This page only records that your share is settled.'}
        </p>
      </section>
      <Button onClick={() => navigate(groupId ? paths.appTripSplit.replace(':groupId', groupId) : paths.appTrips)}>
        Back to fare split
      </Button>
    </div>
  );
}
