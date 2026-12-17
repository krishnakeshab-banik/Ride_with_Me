import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { Button } from '@/components/ui/Button';
import { FilterChip } from '@/components/ui/FilterChip';
import { PageLoader } from '@/components/ui/PageLoader';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { TravelRequestDraft } from '@/types/discovery';
import { draftFromSavedRequest, type BrowsePartnerFilters, type PartnerCandidate } from '@/types/matching';
import { cn } from '@/utils/cn';

const AREA_CHOICES = ['Main Gate', 'Hostel 10', 'Campus Gate', 'Powai', 'Andheri', 'Dadar', 'Airport'];
const LOCATION_CHOICES = ['CSMIA Terminal 2', 'Dadar Station', 'Campus loop', 'Airport'];

const TIME_WINDOWS = [
  { value: '', label: 'Any time' },
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'night', label: 'Night' },
] as const;

const emptyFilters = (): BrowsePartnerFilters => ({
  query: '',
  destination: '',
  date: '',
  departure: '',
  departureWindow: '',
  pickup: '',
  pickupDistance: '',
  community: '',
  seats: '',
  transport: '',
  sort: 'departure',
});

export default function BrowsePartnersPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [area, setArea] = useState('');
  const [location, setLocation] = useState('');
  const [areaReady, setAreaReady] = useState(false);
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
        let remote = null;
        try {
          remote = await matchingService.getMyTravelRequest();
        } catch (caught) {
          if (!local && !cancelled) setError(toApiError(caught).message);
        }
        const next = remote ? draftFromSavedRequest(remote) : local;
        if (!cancelled) setRequest(next);
        if (user && next && !remote) {
          await matchingService.createTravelRequest(user, next).catch(() => undefined);
        }
        if (!cancelled) {
          setArea(next?.pickup || '');
          setLocation(next?.destination || '');
          setAreaReady(true);
        }
      } catch (caught) {
        if (!cancelled) {
          setError(toApiError(caught).message);
          const local = discoveryService.getTravelRequest();
          setRequest(local);
          setArea(local?.pickup || '');
          setLocation(local?.destination || '');
          setAreaReady(true);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const browseFilters = useMemo<BrowsePartnerFilters>(
    () => ({
      ...filters,
      pickup: area,
      destination: location,
    }),
    [area, filters, location],
  );

  useEffect(() => {
    if (!ready || !areaReady || (!area && !location)) {
      setLoading(false);
      setPartners([]);
      return;
    }
    setLoading(true);
    matchingService
      .browse(browseFilters)
      .then((next) => {
        setPartners(next);
        setSelectedId((current) => (next.some((partner) => partner.requestId === current) ? current : next[0]?.requestId));
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, [area, areaReady, browseFilters, location, ready]);

  const update = (patch: Partial<BrowsePartnerFilters>) => setFilters((current) => ({ ...current, ...patch }));
  const selected = partners.find((partner) => partner.requestId === selectedId) ?? partners[0];

  if (!ready) return <PageLoader kind="cards" label="Loading travel partners…" />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Browse partners</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Shared ride requests</h1>
          <p className="mt-2 max-w-2xl text-ink-muted">
            See people who shared a request to the same location. Filter by pickup area and departure time.
          </p>
        </div>
        <Button variant="secondary" fullWidth={false} className="px-5" onClick={() => setShowFilters((current) => !current)}>
          {showFilters ? 'Hide extra filters' : 'More filters'}
        </Button>
      </div>

      {!request ? (
        <section className="rounded-card bg-primary-soft px-4 py-3 text-sm text-ink-muted">
          You can browse riders now. Add a travel request if you want to send an invitation.
          <button type="button" className="ml-2 font-semibold text-primary" onClick={() => navigate(paths.appRequest)}>
            Create request
          </button>
        </section>
      ) : null}

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="text-sm font-medium text-ink">Destination</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {LOCATION_CHOICES.map((choice) => (
            <FilterChip key={choice} active={location === choice} onClick={() => setLocation(choice)}>
              {choice}
            </FilterChip>
          ))}
          {request?.destination && !LOCATION_CHOICES.includes(request.destination) ? (
            <FilterChip active={location === request.destination} onClick={() => setLocation(request.destination)}>
              {request.destination}
            </FilterChip>
          ) : null}
        </div>
        <div className="mt-3">
          <TextField
            label="Or type a destination"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Airport, station or campus"
          />
        </div>
      </section>

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="text-sm font-medium text-ink">Pickup area</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {AREA_CHOICES.map((choice) => (
            <FilterChip key={choice} active={area === choice} onClick={() => setArea(choice)}>
              {choice}
            </FilterChip>
          ))}
          {request?.pickup && !AREA_CHOICES.includes(request.pickup) ? (
            <FilterChip active={area === request.pickup} onClick={() => setArea(request.pickup)}>
              {request.pickup}
            </FilterChip>
          ) : null}
        </div>
        <div className="mt-3">
          <TextField
            label="Or type an area"
            value={area}
            onChange={(event) => setArea(event.target.value)}
            placeholder="Campus, neighbourhood or station"
          />
        </div>
      </section>

      {area || location ? (
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <p className="text-sm font-medium text-ink">Departure time</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TIME_WINDOWS.map((option) => (
              <FilterChip
                key={option.value || 'any-time'}
                active={filters.departureWindow === option.value}
                onClick={() => update({ departureWindow: option.value })}
              >
                {option.label}
              </FilterChip>
            ))}
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <TextField
              label="Exact time"
              type="time"
              value={filters.departure}
              onChange={(event) => update({ departure: event.target.value })}
            />
            <TextField
              label="Travel date"
              type="date"
              value={filters.date}
              onChange={(event) => update({ date: event.target.value })}
            />
          </div>
        </section>
      ) : (
        <section className="rounded-card bg-surface p-6 text-center shadow-sm">
          <p className="font-semibold">Select a destination to see shared requests</p>
          <p className="mt-2 text-sm text-ink-muted">Browse Partners shows people who shared a ride to that location.</p>
        </section>
      )}

      {showFilters && (area || location) ? (
        <div className="grid gap-4 rounded-card bg-surface p-4 shadow-sm">
          <TextField
            label="Search"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Name, campus or destination"
          />
          <div>
            <p className="mb-2 text-sm font-medium">Community</p>
            <div className="flex flex-wrap gap-2">
              {[
                { value: '', label: 'Any' },
                { value: 'verified', label: 'University verified' },
                { value: 'university', label: 'Student' },
                { value: 'general', label: 'Normal' },
              ].map((option) => (
                <FilterChip
                  key={option.value || 'any'}
                  active={filters.community === option.value}
                  onClick={() => update({ community: option.value as BrowsePartnerFilters['community'] })}
                >
                  {option.label}
                </FilterChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Seats</p>
            <div className="flex flex-wrap gap-2">
              {[
                { value: '', label: 'Any seats' },
                { value: '1', label: '1 or more' },
                { value: '2', label: '2 or more' },
              ].map((option) => (
                <FilterChip key={option.value || 'any-seats'} active={filters.seats === option.value} onClick={() => update({ seats: option.value })}>
                  {option.label}
                </FilterChip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Sort</p>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'departure', label: 'Departure time' },
                { value: 'compatibility', label: 'Compatibility' },
                { value: 'seats', label: 'Available seats' },
              ].map((option) => (
                <FilterChip
                  key={option.value}
                  active={filters.sort === option.value}
                  onClick={() => update({ sort: option.value as BrowsePartnerFilters['sort'] })}
                >
                  {option.label}
                </FilterChip>
              ))}
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={() => {
              setFilters(emptyFilters());
            }}
          >
            Reset filters
          </Button>
        </div>
      ) : null}

      {area || location ? (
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
      ) : null}

      {!(area || location) ? null : loading ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <CardSkeleton className="min-h-56" />
          <CardSkeleton className="min-h-56" />
        </div>
      ) : partners.length === 0 ? (
        <section className="rounded-card bg-surface p-6 text-center shadow-sm">
          <p className="font-semibold">No shared requests for this location yet</p>
          <p className="mt-2 text-sm text-ink-muted">Ask travellers to share a request while finding a partner, or try another destination or time.</p>
          <Button className="mt-4" onClick={() => navigate(paths.appFind)}>
            Find a Partner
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
            <p className="text-sm text-ink-muted">Select a marker to review a shared request to this location.</p>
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
