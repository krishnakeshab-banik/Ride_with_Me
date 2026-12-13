import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { paths } from '@/routes/paths';
import { fareService } from '@/services/fareService';
import { formatInr } from '@/utils/fareFormat';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

export default function FareBreakdownPage() {
  const navigate = useNavigate();
  const { optionId } = useParams();
  const selection = useMemo(() => fareService.getSelection(), []);

  if (!selection || selection.option.id !== optionId) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Fare breakdown</h1>
        <p className="mt-2 text-ink-muted">Choose an estimate before opening the breakdown.</p>
        <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appFares)}>
          Back to comparison
        </Button>
      </section>
    );
  }

  const { option, context, distanceKm } = selection;
  const rows = [
    ['Base fare', option.breakdown.baseFare],
    [`Distance fare · ${distanceKm} km`, option.breakdown.distanceFare],
    ['Taxes and fees', option.breakdown.taxesAndFees],
  ] as const;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.appFares)} />
        <div>
          <h1 className="text-2xl font-bold">Fare breakdown</h1>
          <p className="text-sm text-ink-muted">{option.vehicleLabel}</p>
        </div>
      </div>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="font-semibold">
          {context.pickup} → {context.destination}
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          {formatTripDate(context.date)} · {formatTripTime(context.departure)} · {context.travellers} travellers
        </p>
        {option.lowest && (
          <p className="mt-3 inline-flex rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
            Lowest estimate
          </p>
        )}
      </section>

      <section className="rounded-card bg-surface p-5 shadow-sm">
        <dl className="flex flex-col gap-3">
          {rows.map(([label, amount]) => (
            <div key={label} className="flex items-center justify-between gap-3 text-sm">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="font-semibold">{formatInr(amount)}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <dt className="font-semibold">Estimated total</dt>
            <dd className="text-xl font-bold">{formatInr(option.breakdown.estimatedTotal)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <dt className="text-ink-muted">Estimated share per traveller</dt>
            <dd className="font-semibold">{formatInr(option.breakdown.estimatedShare)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm text-ink-muted">
          This is a preview estimate. The provider app shows the fare that will actually be charged.
        </p>
      </section>

      <Button onClick={() => navigate(paths.appFareHandoff.replace(':optionId', option.id))}>
        Continue to {option.providerName}
      </Button>
    </div>
  );
}
