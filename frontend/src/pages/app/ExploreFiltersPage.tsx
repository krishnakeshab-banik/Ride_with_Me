import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { FilterChip } from '@/components/ui/FilterChip';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import type { ExploreFilters } from '@/types/discovery';

const TIME_WINDOWS = [
  { value: '', label: 'Any time' },
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
  { value: 'night', label: 'Night' },
] as const;

const DISTANCES = [
  { value: '', label: 'Any distance' },
  { value: 'within-1km', label: 'Nearby pickup' },
  { value: 'within-2km', label: 'Within campus area' },
] as const;

const COMMUNITIES = [
  { value: '', label: 'Any community' },
  { value: 'university', label: 'University verified' },
  { value: 'compatible', label: 'Same campus' },
  { value: 'general', label: 'Normal community' },
] as const;

const TRANSPORTS = [
  { value: '', label: 'Any transport' },
  { value: 'shared-cab', label: 'Shared cab' },
  { value: 'auto', label: 'Auto' },
  { value: 'metro', label: 'Metro' },
] as const;

const todayIso = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

const readFilters = (params: URLSearchParams): ExploreFilters => ({
  ...discoveryService.emptyExploreFilters(),
  query: params.get('q') ?? '',
  destination: params.get('destination') ?? '',
  date: params.get('date') ?? '',
  departureWindow: params.get('window') ?? '',
  pickupDistance: params.get('distance') ?? '',
  community: params.get('community') ?? '',
  transport: params.get('transport') ?? '',
  todayOnly: params.get('today') === '1',
  withinOneKm: params.get('near') === '1',
});

const toParams = (filters: ExploreFilters) => {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.destination) params.set('destination', filters.destination);
  if (filters.date) params.set('date', filters.date);
  if (filters.departureWindow) params.set('window', filters.departureWindow);
  if (filters.pickupDistance) params.set('distance', filters.pickupDistance);
  if (filters.community) params.set('community', filters.community);
  if (filters.transport) params.set('transport', filters.transport);
  if (filters.todayOnly) params.set('today', '1');
  if (filters.withinOneKm || filters.pickupDistance === 'within-1km') params.set('near', '1');
  return params;
};

const communityForBrowse = (community: string) => {
  if (community === 'university') return 'verified' as const;
  if (community === 'compatible') return 'university' as const;
  if (community === 'general') return 'general' as const;
  return '' as const;
};

export default function ExploreFiltersPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState(() => readFilters(params));
  const [count, setCount] = useState(0);

  useEffect(() => {
    matchingService
      .browse({
        query: filters.query,
        destination: filters.destination,
        date: filters.todayOnly ? todayIso() : filters.date,
        departure: '',
        departureWindow: filters.departureWindow,
        pickup: '',
        pickupDistance: filters.pickupDistance,
        community: communityForBrowse(filters.community),
        seats: '',
        transport: filters.transport,
        sort: 'compatibility',
      })
      .then((partners) => setCount(partners.length))
      .catch(() => setCount(0));
  }, [filters]);

  const update = (patch: Partial<ExploreFilters>) => setFilters((current) => ({ ...current, ...patch }));
  const activeCount = [
    filters.destination,
    filters.date,
    filters.departureWindow,
    filters.pickupDistance,
    filters.community,
    filters.transport,
    filters.todayOnly,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col gap-5 pb-8">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(`${paths.appExplore}?${params.toString()}`)} />
        <div>
          <h1 className="text-2xl font-bold">Explore Filters</h1>
          <p className="text-sm text-ink-muted">
            {activeCount} filters · {count} travel {count === 1 ? 'request' : 'requests'}
          </p>
        </div>
      </div>

      <div className="rise-in flex flex-col gap-5 rounded-card bg-surface p-4 shadow-sm sm:p-5">
        <TextField
          label="Destination"
          value={filters.destination}
          onChange={(event) => update({ destination: event.target.value })}
          placeholder="CSMIA Terminal 2"
        />

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Date</p>
          <div className="mb-3 flex flex-wrap gap-2">
            <FilterChip active={filters.todayOnly} onClick={() => update({ todayOnly: true, date: todayIso() })}>
              Today
            </FilterChip>
            <FilterChip active={!filters.todayOnly && !filters.date} onClick={() => update({ todayOnly: false, date: '' })}>
              Any date
            </FilterChip>
          </div>
          <TextField
            label="Choose a date"
            type="date"
            value={filters.date}
            onChange={(event) => update({ date: event.target.value, todayOnly: false })}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Departure time</p>
          <div className="flex flex-wrap gap-2">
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
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Pickup distance</p>
          <div className="flex flex-wrap gap-2">
            {DISTANCES.map((option) => (
              <FilterChip
                key={option.value || 'any-distance'}
                active={filters.pickupDistance === option.value}
                onClick={() => update({ pickupDistance: option.value, withinOneKm: option.value === 'within-1km' })}
              >
                {option.label}
              </FilterChip>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Community</p>
          <div className="flex flex-wrap gap-2">
            {COMMUNITIES.map((option) => (
              <FilterChip
                key={option.value || 'any-community'}
                active={filters.community === option.value}
                onClick={() => update({ community: option.value })}
              >
                {option.label}
              </FilterChip>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-ink">Transport preference</p>
          <div className="flex flex-wrap gap-2">
            {TRANSPORTS.map((option) => (
              <FilterChip
                key={option.value || 'any-transport'}
                active={filters.transport === option.value}
                onClick={() => update({ transport: option.value })}
              >
                {option.label}
              </FilterChip>
            ))}
          </div>
        </div>

        <button
          type="button"
          className="text-left text-sm font-semibold text-primary"
          onClick={() => setFilters(discoveryService.emptyExploreFilters())}
        >
          Reset filters
        </button>
      </div>

      <Button withArrow onClick={() => navigate(`${paths.appExplore}?${toParams(filters).toString()}`)}>
        Show {count} travel {count === 1 ? 'request' : 'requests'}
      </Button>
    </div>
  );
}
