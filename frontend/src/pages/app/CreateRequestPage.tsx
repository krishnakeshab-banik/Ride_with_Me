import { Minus, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { RouteMap } from '@/components/illustrations/RouteMap';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { TextField } from '@/components/ui/TextField';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { TimeFlexibility } from '@/types/discovery';

const pickupChips = [
  { value: 'Main Gate', label: 'Main Gate' },
  { value: 'Hostel 10', label: 'Hostel 10' },
  { value: 'Campus Gate', label: 'Campus Gate' },
];

const flexibilityOptions = [
  { value: '15', label: '±15 min' },
  { value: '30', label: '±30 min' },
  { value: '60', label: '±1 hr' },
] as const;

export default function CreateRequestPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const saved = discoveryService.getTravelRequest();
  const defaultPickup =
    user?.community === 'university' ? `${user.universityName ?? 'Campus'} Main Gate` : 'Campus, station or address';

  const [pickup, setPickup] = useState(saved?.pickup ?? defaultPickup);
  const [destination, setDestination] = useState(params.get('destination') || saved?.destination || '');
  const [date, setDate] = useState(saved?.date ?? new Date().toISOString().slice(0, 10));
  const [departure, setDeparture] = useState(saved?.departure ?? '17:30');
  const [flexibility, setFlexibility] = useState<TimeFlexibility>(saved?.flexibility ?? '15');
  const [seats, setSeats] = useState(saved?.seats ?? 2);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  const routeLabel = useMemo(() => {
    const from = user?.universityName ?? 'Pickup';
    return `${from} → ${destination || 'Destination'}`;
  }, [destination, user?.universityName]);

  const submit = async () => {
    if (!pickup.trim() || !destination.trim()) {
      setError('Add a pickup point and a destination.');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      const draft = {
        pickup: pickup.trim(),
        destination: destination.trim(),
        date,
        departure,
        flexibility,
        seats,
      };
      if (!user) throw new Error('Sign in again to create a travel request.');
      await matchingService.createTravelRequest(user, draft);
      await discoveryService.saveTravelRequest(draft);
      navigate(paths.appFind);
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.app)} />
        <div>
          <h1 className="text-2xl font-bold">Create Travel Request</h1>
          <p className="text-sm text-ink-muted">Match with students heading your way</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="overflow-hidden rounded-card bg-surface shadow-sm">
          <RouteMap className="h-44 w-full sm:h-56" />
          <div className="flex items-center justify-between px-4 py-3 text-sm">
            <p className="font-semibold">{routeLabel}</p>
            <p className="text-ink-muted">18 km</p>
          </div>
        </div>

        <div className="rise-in flex flex-col gap-4 rounded-card bg-surface p-4 shadow-sm sm:p-5">
          <TextField label="Pickup location" value={pickup} onChange={(event) => setPickup(event.target.value)} />
          <ChipGroup
            options={pickupChips}
            selected={pickupChips.filter((chip) => pickup === chip.value).map((chip) => chip.value)}
            onToggle={(value) => setPickup(value)}
          />
          <TextField
            label="Destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="Where are you heading?"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Date" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <TextField
              label="Departure"
              type="time"
              value={departure}
              onChange={(event) => setDeparture(event.target.value)}
            />
          </div>
          <ChipGroup
            label="Time flexibility"
            options={flexibilityOptions}
            selected={[flexibility]}
            onToggle={(value) => setFlexibility(value)}
          />
          <div>
            <p className="text-sm font-medium">Seats needed, including yourself</p>
            <div className="mt-2 flex items-center gap-4">
              <button
                type="button"
                aria-label="Fewer seats"
                className="flex size-11 items-center justify-center rounded-full bg-field"
                onClick={() => setSeats((current) => Math.max(1, current - 1))}
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="min-w-8 text-center text-lg font-semibold">{seats}</span>
              <button
                type="button"
                aria-label="More seats"
                className="flex size-11 items-center justify-center rounded-full bg-field"
                onClick={() => setSeats((current) => Math.min(4, current + 1))}
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-ink-muted">
            Fare comparison stays in Uber, Ola and Rapido. This request only finds students heading the same way.
          </p>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}
          <Button withArrow loading={loading} onClick={() => void submit()}>
            Find Travel Partners
          </Button>
        </div>
      </div>
    </div>
  );
}
