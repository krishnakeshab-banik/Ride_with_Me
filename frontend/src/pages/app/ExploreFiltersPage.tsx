import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';
import { TextField } from '@/components/ui/TextField';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import type { ExploreFilters } from '@/types/discovery';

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
        date: filters.date,
        departure: '',
        pickup: '',
        community: filters.community === 'university' ? 'verified' : filters.community === 'compatible' ? '' : '',
        seats: '',
        transport: filters.transport,
        sort: 'compatibility',
      })
      .then((partners) => setCount(partners.length))
      .catch(() => setCount(0));
  }, [filters]);

  const update = (patch: Partial<ExploreFilters>) => setFilters((current) => ({ ...current, ...patch }));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(`${paths.appExplore}?${params.toString()}`)} />
        <div>
          <h1 className="text-2xl font-bold">Explore Filters</h1>
          <p className="text-sm text-ink-muted">
            {Object.values(filters).filter(Boolean).length} filters · {count} travel requests
          </p>
        </div>
      </div>

      <div className="rise-in flex flex-col gap-4 rounded-card bg-surface p-4 shadow-sm sm:p-5">
        <TextField
          label="Destination"
          value={filters.destination}
          onChange={(event) => update({ destination: event.target.value })}
          placeholder="CSMIA Terminal 2"
        />
        <TextField
          label="Date"
          type="date"
          value={filters.date}
          onChange={(event) => update({ date: event.target.value, todayOnly: false })}
        />
        <SelectField
          label="Departure time"
          value={filters.departureWindow}
          onChange={(departureWindow) => update({ departureWindow })}
          placeholder="Any time"
          options={[
            { value: 'afternoon', label: '5:00 PM – 6:00 PM' },
            { value: 'evening', label: '6:00 PM – 8:00 PM' },
          ]}
        />
        <SelectField
          label="Pickup distance"
          value={filters.pickupDistance}
          onChange={(pickupDistance) => update({ pickupDistance, withinOneKm: pickupDistance === 'within-1km' })}
          placeholder="Any distance"
          options={[
            { value: 'within-1km', label: 'Within 1 km' },
            { value: 'within-2km', label: 'Within 2 km' },
          ]}
        />
        <SelectField
          label="Community or university"
          value={filters.community}
          onChange={(community) => update({ community })}
          placeholder="Any community"
          options={[
            { value: 'university', label: 'University verified' },
            { value: 'compatible', label: 'IIT Bombay and compatible communities' },
          ]}
        />
        <SelectField
          label="Transport preference"
          value={filters.transport}
          onChange={(transport) => update({ transport })}
          placeholder="Any transport"
          options={[
            { value: 'shared-cab', label: 'Shared cab' },
            { value: 'auto', label: 'Auto' },
            { value: 'metro', label: 'Metro' },
          ]}
        />
        <button
          type="button"
          className="text-sm font-semibold text-primary"
          onClick={() => setFilters(discoveryService.emptyExploreFilters())}
        >
          Reset filters
        </button>
      </div>

      <Button withArrow onClick={() => navigate(`${paths.appExplore}?${toParams(filters).toString()}`)}>
        Show {count} travel requests
      </Button>
    </div>
  );
}
