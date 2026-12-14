import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { fareService } from '@/services/fareService';
import { tripService } from '@/services/tripService';
import type { TripView } from '@/types/trip';
import { formatInr } from '@/utils/fareFormat';
import { cn } from '@/utils/cn';

export default function FareSplitPage() {
  const navigate = useNavigate();
  const { groupId } = useParams();
  const shared = fareService.getSharedBooking();
  const [trip, setTrip] = useState<TripView | null>(null);
  const [fare, setFare] = useState(shared?.fare ? String(shared.fare) : '');
  const [tab, setTab] = useState<'pending' | 'paid'>('pending');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!groupId) return;
    tripService
      .getTrip(groupId)
      .then(setTrip)
      .catch((caught) => setError(toApiError(caught).message));
  }, [groupId]);

  const createSplit = async () => {
    if (!groupId) return;
    const amount = Number(fare);
    if (!Number.isInteger(amount) || amount < 1) {
      setError('Enter the whole-rupee fare from the provider app.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      setTrip(await tripService.createSplit(groupId, amount));
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const markPaid = async () => {
    if (!trip) return;
    const me = trip.members.find((member) => member.isYou);
    if (!me) return;
    setLoading(true);
    try {
      setTrip(await tripService.markPaid(trip.groupId, me.userId));
      navigate(paths.appTripPaid.replace(':groupId', trip.groupId));
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  const remind = async () => {
    if (!trip) return;
    try {
      setTrip(await tripService.remindUnpaid(trip.groupId));
      setNotice('Reminder sent to the group chat.');
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  const openUpi = () => {
    if (!trip?.myShare) return;
    if (!upiId.trim()) {
      setNotice('Enter the UPI ID of the person who paid the cab, then open your UPI app.');
      return;
    }
    const link = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent('Ride With Me')}&am=${trip.myShare}&cu=INR&tn=${encodeURIComponent(trip.name)}`;
    window.location.href = link;
    setNotice('If your UPI app did not open, pay the share there and then mark it paid.');
  };

  if (!trip && !error) return <PageLoader kind="detail" label="Loading fare split…" />;
  if (!trip) {
    return (
      <p role="alert" className="text-sm text-danger">
        {error}
      </p>
    );
  }

  const members = trip.members.filter((member) => (tab === 'paid' ? member.paid : !member.paid));

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appTrip.replace(':groupId', trip.groupId))} />
        <div>
          <h1 className="text-2xl font-bold">Fare Splitting</h1>
          <p className="text-sm text-ink-muted">{trip.name}</p>
        </div>
      </div>

      {trip.fare === null ? (
        <section className="rounded-card bg-surface p-5 shadow-sm">
          <h2 className="text-xl font-bold">Confirm the trip fare</h2>
          <p className="mt-2 text-sm text-ink-muted">
            Use the fare from the provider app. Ride With Me splits that amount equally and does not collect the payment.
          </p>
          <div className="mt-4">
            <TextField
              label="Fare charged by the provider"
              type="number"
              min={1}
              value={fare}
              onChange={(event) => setFare(event.target.value)}
            />
          </div>
          <Button className="mt-4" loading={loading} disabled={!trip.canCreateSplit} onClick={() => void createSplit()}>
            Confirm fare split
          </Button>
        </section>
      ) : (
        <>
          <section className="rounded-card bg-primary-soft p-5">
            <p className="text-sm text-ink-muted">Total fare</p>
            <p className="mt-1 text-4xl font-bold">{formatInr(trip.fare)}</p>
            <p className="mt-2 text-sm text-ink-muted">
              {trip.travellers} travellers · your share {trip.myShare !== null ? formatInr(trip.myShare) : '—'}
            </p>
          </section>

          <div className="flex gap-2">
            {(['pending', 'paid'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                className={cn(
                  'h-10 rounded-full border px-4 text-sm font-semibold capitalize',
                  tab === item ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface',
                )}
              >
                {item}
              </button>
            ))}
          </div>

          <section className="rounded-card bg-surface p-5 shadow-sm">
            {members.length === 0 ? (
              <p className="text-sm text-ink-muted">No travellers in this list.</p>
            ) : (
              members.map((member) => (
                <div key={member.userId} className="flex items-center gap-3 py-2">
                  <Avatar name={member.name} src={member.photoDataUrl} className="size-11 text-sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{member.isYou ? `${member.name} (You)` : member.name}</p>
                    <p className="text-sm text-ink-muted">{member.amount !== null ? formatInr(member.amount) : '—'}</p>
                  </div>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-1 text-xs font-semibold',
                      member.paid ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary',
                    )}
                  >
                    {member.paid ? 'Paid' : 'Pending'}
                  </span>
                </div>
              ))
            )}
          </section>

          <section className="rounded-card bg-surface p-5 shadow-sm">
            <h2 className="font-bold">Pay your share in a UPI app</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Ride With Me does not hold money. Open your UPI app to pay the person who booked the cab.
            </p>
            <div className="mt-4">
              <TextField
                label="UPI ID of the person who paid"
                value={upiId}
                onChange={(event) => setUpiId(event.target.value)}
                placeholder="name@upi"
              />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button onClick={openUpi} disabled={trip.myPaid}>
                Open UPI app
              </Button>
              <Button variant="secondary" loading={loading} disabled={trip.myPaid} onClick={() => void markPaid()}>
                {trip.myPaid ? 'Your share is paid' : 'Mark my share paid'}
              </Button>
            </div>
          </section>

          {trip.pendingCount > 0 && (
            <Button variant="secondary" onClick={() => void remind()}>
              Remind unpaid travellers
            </Button>
          )}
        </>
      )}

      {notice && <p className="text-sm text-ink-muted">{notice}</p>}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
