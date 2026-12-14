import { MapPin } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FareOptionCard } from '@/components/fares/FareOptionCard';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { fareService } from '@/services/fareService';
import type { FareCategory, FareComparison, FareOption, FareTripContext } from '@/types/fare';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';
import { cn } from '@/utils/cn';

const categories: Array<{ value: FareCategory | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'bike', label: 'Bike' },
  { value: 'auto', label: 'Auto' },
  { value: 'cab', label: 'Cab' },
  { value: 'xl', label: 'XL' },
];

export default function FareComparePage() {
  const navigate = useNavigate();
  const [context, setContext] = useState<FareTripContext | null>(null);
  const [distance, setDistance] = useState(fareService.getSavedDistance()?.toString() ?? '');
  const [category, setCategory] = useState<FareCategory | 'all'>('all');
  const [comparison, setComparison] = useState<FareComparison | null>(null);
  const [selectedId, setSelectedId] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    fareService
      .getTripContext()
      .then(async (next) => {
        setContext(next);
        const savedDistance = fareService.getSavedDistance();
        if (!next || !savedDistance) return;
        const comparisonResult = await fareService.compare(savedDistance, next.travellers, 'all');
        setComparison(comparisonResult);
        setSelectedId(comparisonResult.lowestOptionId ?? undefined);
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, []);

  const selected = useMemo(
    () => comparison?.options.find((option) => option.id === selectedId) ?? comparison?.options.find((option) => option.lowest) ?? null,
    [comparison, selectedId],
  );

  const runCompare = async (nextCategory = category) => {
    if (!context) return;
    const distanceKm = Number(distance);
    if (!Number.isFinite(distanceKm) || distanceKm < 1 || distanceKm > 200) {
      setError('Enter an approximate trip distance between 1 and 200 km.');
      return;
    }
    setComparing(true);
    setError(undefined);
    try {
      fareService.saveDistance(distanceKm);
      const next = await fareService.compare(distanceKm, context.travellers, nextCategory);
      setComparison(next);
      setSelectedId(next.lowestOptionId ?? undefined);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setComparing(false);
    }
  };

  const openBreakdown = (option: FareOption) => {
    if (!context || !comparison) return;
    fareService.saveSelection({ distanceKm: comparison.distanceKm, option, context });
    navigate(paths.appFareOption.replace(':optionId', option.id));
  };

  if (loading) return <PageLoader kind="detail" label="Loading trip details…" />;

  if (!context) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Compare Cab Prices</h1>
        <p className="mt-2 text-ink-muted">Create a travel request or join a group before comparing estimates.</p>
        <Button className="mt-5" fullWidth={false} onClick={() => navigate(paths.appRequest)}>
          Create travel request
        </Button>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(context.groupId ? paths.appGroup.replace(':groupId', context.groupId) : paths.app)} />
        <div>
          <h1 className="text-2xl font-bold">Compare Cab Prices</h1>
          <p className="text-sm text-ink-muted">Estimated fares for this ride. Booking stays in the provider app.</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-4">
          <section className="rounded-card bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              {context.groupName ?? 'Your travel request'}
            </p>
            <p className="mt-3 flex items-start gap-2 font-semibold">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {context.pickup} → {context.destination}
            </p>
            <p className="mt-2 text-sm text-ink-muted">
              {formatTripDate(context.date)} · {formatTripTime(context.departure)} · {context.travellers}{' '}
              {context.travellers === 1 ? 'traveller' : 'travellers'}
            </p>
          </section>

          <section className="rounded-card bg-surface p-5 shadow-sm">
            <TextField
              label="Approximate distance (km)"
              type="number"
              min={1}
              max={200}
              value={distance}
              onChange={(event) => setDistance(event.target.value)}
              placeholder="Needed because live maps are not connected"
            />
            <p className="mt-3 text-sm text-ink-muted">
              Estimates use this distance and a transparent preview model. They are not live provider quotes.
            </p>
            <Button className="mt-4" loading={comparing} onClick={() => void runCompare()}>
              Compare estimates
            </Button>
          </section>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => {
                  setCategory(item.value);
                  if (comparison) void runCompare(item.value);
                }}
                className={cn(
                  'h-10 rounded-full border px-4 text-sm font-semibold transition',
                  category === item.value ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface',
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {!comparison ? (
            <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">
              Enter the approximate distance to compare Uber, Ola and Rapido estimates.
            </p>
          ) : comparison.options.length === 0 ? (
            <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">No estimates for this vehicle category.</p>
          ) : (
            <div className="grid gap-3">
              {comparison.options.map((option) => (
                <FareOptionCard
                  key={option.id}
                  option={option}
                  selected={selected?.id === option.id}
                  onSelect={() => setSelectedId(option.id)}
                />
              ))}
            </div>
          )}

          {comparison && <p className="text-sm text-ink-muted">{comparison.note}</p>}

          {selected && (
            <Button onClick={() => openBreakdown(selected)}>View fare breakdown</Button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
