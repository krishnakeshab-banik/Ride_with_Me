import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { TravelRequestDraft } from '@/types/discovery';
import { draftFromSavedRequest, type BrowsePartnerFilters, type PartnerCandidate } from '@/types/matching';
import { cn } from '@/utils/cn';

const emptyFilters = (): BrowsePartnerFilters => ({
  query: '',
  destination: '',
  date: '',
  departure: '',
  pickup: '',
  community: '',
  seats: '',
  transport: '',
  sort: 'compatibility',
});

export default function BrowsePartnersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [view, setView] = useState<'list' | 'map'>('list');
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      try {
        const local = discoveryService.getTravelRequest();
        const remote = await matchingService.getMyTravelRequest();
        const next = remote ? draftFromSavedRequest(remote) : local;
        if (!cancelled) setRequest(next);
        if (user && next && !remote) await matchingService.createTravelRequest(user, next);
      } catch (caught) {
        if (!cancelled) setError(toApiError(caught).message);
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!ready || !request) {
      setLoading(false);
      setPartners([]);
      return;
    }
    setLoading(true);
    matchingService
      .browse(filters)
      .then((next) => {
        setPartners(next);
        setSelectedId((current) => (next.some((partner) => partner.requestId === current) ? current : next[0]?.requestId));
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, [filters, ready, request]);

  const update = (patch: Partial<BrowsePartnerFilters>) => setFilters((current) => ({ ...current, ...patch }));
  const selected = partners.find((partner) => partner.requestId === selectedId) ?? partners[0];

  if (!ready) return <PageLoader kind="cards" label="Loading travel partners…" />;

  if (!request) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight">Find Partners</h1>
        <p className="mt-2 text-ink-muted">Create a travel request so browsing can use the same matching rules as Find a Partner.</p>
        <Button className="mt-4" onClick={() => navigate(paths.appRequest)}>
          Create Travel Request
        </Button>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Travel matches</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Find Partners</h1>
          <p className="mt-2 max-w-2xl text-ink-muted">
            Browse students heading your way. Connect sends an invitation. A group forms only after it is accepted.
          </p>
        </div>
        <Button variant="secondary" fullWidth={false} className="px-5" onClick={() => setShowFilters((current) => !current)}>
          {showFilters ? 'Hide filters' : 'Filters'}
        </Button>
      </div>

      {showFilters && (
        <div className="grid gap-3 rounded-card bg-surface p-4 shadow-sm md:grid-cols-2">
          <TextField label="Search" value={filters.query} onChange={(event) => update({ query: event.target.value })} placeholder="Name, campus or destination" />
          <TextField label="Destination" value={filters.destination} onChange={(event) => update({ destination: event.target.value })} />
          <TextField label="Travel date" type="date" value={filters.date} onChange={(event) => update({ date: event.target.value })} />
          <TextField label="Departure time" type="time" value={filters.departure} onChange={(event) => update({ departure: event.target.value })} />
          <TextField label="Pickup location" value={filters.pickup} onChange={(event) => update({ pickup: event.target.value })} />
          <SelectField
            label="University or community"
            value={filters.community}
            onChange={(community) => update({ community: community as BrowsePartnerFilters['community'] })}
            options={[
              { value: '', label: 'Any community' },
              { value: 'verified', label: 'University Verified' },
              { value: 'university', label: 'University' },
              { value: 'general', label: 'General Community' },
            ]}
          />
          <SelectField
            label="Available seats"
            value={filters.seats}
            onChange={(seats) => update({ seats })}
            options={[
              { value: '', label: 'Any seats' },
              { value: '1', label: '1 or more' },
              { value: '2', label: '2 or more' },
            ]}
          />
          <SelectField
            label="Travel preference"
            value={filters.transport}
            onChange={(transport) => update({ transport })}
            options={[
              { value: '', label: 'Any preference' },
              { value: 'shared-cab', label: 'Shared cab' },
              { value: 'auto', label: 'Auto' },
              { value: 'metro', label: 'Metro' },
            ]}
          />
          <SelectField
            label="Sort"
            value={filters.sort}
            onChange={(sort) => update({ sort: sort as BrowsePartnerFilters['sort'] })}
            options={[
              { value: 'compatibility', label: 'Compatibility' },
              { value: 'departure', label: 'Departure time' },
              { value: 'seats', label: 'Available seats' },
            ]}
          />
          <Button variant="secondary" onClick={() => setFilters(emptyFilters())}>
            Reset filters
          </Button>
        </div>
      )}

      <div className="flex gap-2">
        {(['list', 'map'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setView(option)}
            className={cn(
              'h-10 rounded-full border px-4 text-sm font-semibold capitalize transition',
              view === option ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface',
            )}
          >
            {option === 'map' ? 'Map view' : 'List view'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <CardSkeleton className="min-h-56" />
          <CardSkeleton className="min-h-56" />
        </div>
      ) : partners.length === 0 ? (
        <section className="rounded-card bg-surface p-6 text-center shadow-sm">
          <p className="font-semibold">No matches yet</p>
          <p className="mt-2 text-sm text-ink-muted">No compatible travel requests are available for these filters.</p>
          <Button className="mt-4" onClick={() => navigate(paths.appFind)}>
            Find partners
          </Button>
        </section>
      ) : view === 'list' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {partners.map((partner) => (
            <PartnerCard key={partner.requestId} partner={partner} showMatchPercent={partner.matchPercent > 0} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="relative min-h-80 overflow-hidden rounded-card bg-map p-4">
            <p className="text-sm text-ink-muted">Select a marker to review a travel partner returned by the matching service.</p>
            <div className="relative mt-4 h-64">
              {partners.map((partner, index) => (
                <button
                  key={partner.requestId}
                  type="button"
                  onClick={() => setSelectedId(partner.requestId)}
                  className={cn(
                    'pop-in absolute rounded-full px-3 py-1 text-xs font-semibold text-on-primary',
                    selected?.requestId === partner.requestId ? 'bg-success' : 'bg-primary',
                  )}
                  style={{ left: `${12 + ((index * 21) % 70)}%`, top: `${18 + ((index * 19) % 55)}%` }}
                >
                  {partner.name}
                </button>
              ))}
            </div>
          </div>
          {selected && <PartnerCard partner={selected} showMatchPercent={selected.matchPercent > 0} />}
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
