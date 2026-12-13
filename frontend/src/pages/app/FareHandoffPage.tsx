import { ExternalLink } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { fareService } from '@/services/fareService';
import { formatInr } from '@/utils/fareFormat';

export default function FareHandoffPage() {
  const navigate = useNavigate();
  const { optionId } = useParams();
  const selection = useMemo(() => fareService.getSelection(), []);
  const [opened, setOpened] = useState(false);

  if (!selection || selection.option.id !== optionId) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Book in the provider app</h1>
        <p className="mt-2 text-ink-muted">Choose an estimate before continuing to a cab provider.</p>
        <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appFares)}>
          Back to comparison
        </Button>
      </section>
    );
  }

  const { option, context } = selection;

  const openProvider = () => {
    window.open(option.handoffUrl, '_blank', 'noopener,noreferrer');
    setOpened(true);
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appFareOption.replace(':optionId', option.id))} />
        <div>
          <h1 className="text-2xl font-bold">Continue in {option.providerName}</h1>
          <p className="text-sm text-ink-muted">Ride With Me does not book the cab or take payment.</p>
        </div>
      </div>

      <section className="rounded-card bg-primary-soft p-6 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
          <ExternalLink className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-2xl font-bold">Finish the booking in {option.providerName}</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Open {option.providerName}, confirm {context.pickup} to {context.destination}, then come back to share the booking with your group.
        </p>
      </section>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="font-semibold">{option.vehicleLabel}</p>
        <p className="mt-1 text-sm text-ink-muted">Preview estimate {formatInr(option.breakdown.estimatedTotal)}</p>
        <p className="mt-3 text-sm text-ink-muted">
          The amount in {option.providerName} can differ from this preview. Use the provider fare when you share the booking.
        </p>
      </section>

      <Button onClick={openProvider}>Open {option.providerName}</Button>
      <Button variant="secondary" onClick={() => navigate(paths.appFareShare)}>
        {opened ? 'I booked this ride' : 'I already booked this ride'}
      </Button>
    </div>
  );
}
