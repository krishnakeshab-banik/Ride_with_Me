import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { fareService } from '@/services/fareService';

export default function FareSharePage() {
  const navigate = useNavigate();
  const selection = useMemo(() => fareService.getSelection(), []);
  const [fare, setFare] = useState(selection ? String(selection.option.breakdown.estimatedTotal) : '');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!selection) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Share booking details</h1>
        <p className="mt-2 text-ink-muted">Compare estimates and book in a provider app before sharing details.</p>
        <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appFares)}>
          Compare cab prices
        </Button>
      </section>
    );
  }

  const share = async () => {
    const amount = Number(fare);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Enter the fare shown in the provider app.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      await fareService.shareBooking({
        groupId: selection.context.groupId,
        provider: selection.option.provider,
        providerName: selection.option.providerName,
        vehicleLabel: selection.option.vehicleLabel,
        fare: Math.round(amount),
        bookingReference: reference,
        note,
      });
      navigate(paths.appFareShared);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appFareHandoff.replace(':optionId', selection.option.id))} />
        <div>
          <h1 className="text-2xl font-bold">Share booking details</h1>
          <p className="text-sm text-ink-muted">Add the booking made in the provider app.</p>
        </div>
      </div>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="text-sm text-ink-muted">Provider</p>
        <p className="font-semibold">{selection.option.providerName}</p>
        <p className="mt-3 text-sm text-ink-muted">Vehicle</p>
        <p className="font-semibold">{selection.option.vehicleLabel}</p>
      </section>

      <section className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-sm">
        <TextField
          label="Fare from the provider app"
          type="number"
          min={1}
          value={fare}
          onChange={(event) => setFare(event.target.value)}
        />
        <TextField
          label="Booking reference"
          value={reference}
          onChange={(event) => setReference(event.target.value)}
          placeholder="Optional"
        />
        <TextField
          label="Note for the group"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Pickup point, cab number or arrival time"
        />
      </section>

      <Button loading={loading} onClick={() => void share()}>
        Share with group
      </Button>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
