import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { fareService } from '@/services/fareService';
import { formatInr } from '@/utils/fareFormat';

export default function FareSharedPage() {
  const navigate = useNavigate();
  const booking = fareService.getSharedBooking();
  const selection = fareService.getSelection();

  if (!booking) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">No booking shared yet</h1>
        <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appFares)}>
          Compare cab prices
        </Button>
      </section>
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <section className="rounded-card bg-success-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-success shadow-sm">
          <Check className="size-6" aria-hidden />
        </span>
        <h1 className="mt-3 text-2xl font-bold">Booking details shared</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {booking.groupId ? 'Your group can see this booking in the group chat.' : 'The booking is saved for this trip.'}
        </p>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="font-semibold">
          {booking.providerName} · {booking.vehicleLabel}
        </p>
        <p className="mt-2 text-2xl font-bold">{formatInr(booking.fare)}</p>
        {booking.bookingReference && <p className="mt-2 text-sm text-ink-muted">Reference {booking.bookingReference}</p>}
        {booking.note && <p className="mt-2 text-sm text-ink-muted">{booking.note}</p>}
      </section>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button
          onClick={() =>
            navigate(selection?.context.groupId ? paths.appGroup.replace(':groupId', selection.context.groupId) : paths.appTrips)
          }
        >
          Back to group
        </Button>
        {booking.groupId && (
          <Button variant="secondary" onClick={() => navigate(paths.appTripSplit.replace(':groupId', booking.groupId!))}>
            Split this fare
          </Button>
        )}
      </div>
    </div>
  );
}
