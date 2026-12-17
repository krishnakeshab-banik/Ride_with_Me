import { ArrowLeftRight, CalendarDays, Clock3, Minus, Plus, Users } from 'lucide-react';
import { LocationAutocomplete } from '@/components/home/LocationAutocomplete';
import { Button } from '@/components/ui/Button';
import type { PlaceSuggestion } from '@/utils/homePlaces';

interface HomeBookingCardProps {
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  seats: number;
  pickupPlaces: PlaceSuggestion[];
  destinationPlaces: PlaceSuggestion[];
  error?: string;
  matching: boolean;
  browsing: boolean;
  onPickup: (value: string) => void;
  onDestination: (value: string) => void;
  onDate: (value: string) => void;
  onDeparture: (value: string) => void;
  onSeats: (value: number) => void;
  onFindMatch: () => void;
  onBrowse: () => void;
  minDate?: string;
}

export function HomeBookingCard({
  pickup,
  destination,
  date,
  departure,
  seats,
  pickupPlaces,
  destinationPlaces,
  error,
  matching,
  browsing,
  onPickup,
  onDestination,
  onDate,
  onDeparture,
  onSeats,
  onFindMatch,
  onBrowse,
  minDate,
}: HomeBookingCardProps) {
  const swapPlaces = () => {
    onPickup(destination);
    onDestination(pickup);
  };

  return (
    <section className="journey-planner rise-in relative z-10 rounded-card border border-line bg-surface p-3.5 shadow-sm lg:p-4" style={{ animationDelay: '80ms' }}>
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-primary">Journey planner</p>
          <h2 className="text-lg font-semibold tracking-tight">Plan a shared journey</h2>
        </div>
        <p className="hidden text-xs text-ink-muted sm:block">Pickup, destination, date and seats</p>
      </div>

      <div className="grid gap-2">
        <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-end">
          <LocationAutocomplete
            inputId="journey-pickup"
            label="Pickup"
            value={pickup}
            placeholder="Choose a pickup point"
            suggestions={pickupPlaces}
            onChange={onPickup}
            kind="pickup"
          />
          <button
            type="button"
            aria-label="Swap pickup and destination"
            className="mx-auto flex size-11 items-center justify-center rounded-full border border-line bg-field text-primary transition hover:border-primary-line hover:bg-primary-soft lg:mb-1.5"
            onClick={swapPlaces}
          >
            <ArrowLeftRight className="size-4" aria-hidden />
          </button>
          <LocationAutocomplete
            label="Destination"
            value={destination}
            placeholder="Where are you heading?"
            suggestions={destinationPlaces}
            onChange={onDestination}
            kind="destination"
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <label className="flex min-h-14 flex-col justify-center rounded-control bg-field px-3 py-2">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
              <CalendarDays className="size-3.5 text-primary" aria-hidden />
              Date
            </span>
            <input
            type="date"
            min={minDate}
            value={date}
            onChange={(event) => onDate(event.target.value)}
              className="mt-0.5 w-full bg-transparent text-sm font-medium outline-none"
            />
          </label>
          <label className="flex min-h-14 flex-col justify-center rounded-control bg-field px-3 py-2">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
              <Clock3 className="size-3.5 text-primary" aria-hidden />
              Departure
            </span>
            <input
              type="time"
              value={departure}
              onChange={(event) => onDeparture(event.target.value)}
              className="mt-0.5 w-full bg-transparent text-sm font-medium outline-none"
            />
          </label>
          <div className="flex min-h-14 flex-col justify-center rounded-control bg-field px-3 py-2">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-ink-muted">
              <Users className="size-3.5 text-primary" aria-hidden />
              Seats
            </span>
            <div className="mt-1 flex items-center justify-between gap-1">
              <button
                type="button"
                aria-label="Fewer seats"
                className="flex size-8 items-center justify-center rounded-full bg-surface transition hover:bg-primary-soft"
                onClick={() => onSeats(Math.max(1, seats - 1))}
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <span className="min-w-5 text-center text-sm font-semibold">{seats}</span>
              <button
                type="button"
                aria-label="More seats"
                className="flex size-8 items-center justify-center rounded-full bg-surface transition hover:bg-primary-soft"
                onClick={() => onSeats(Math.min(4, seats + 1))}
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Button className="h-11 text-sm" withArrow loading={matching} onClick={onFindMatch}>
          Find a Partner
        </Button>
        <Button className="h-11 text-sm" variant="secondary" loading={browsing} onClick={onBrowse}>
          Browse Partners
        </Button>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        Find a Partner starts an automatic search. Browse Partners lets you pick an area and see who is looking for a ride.
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
