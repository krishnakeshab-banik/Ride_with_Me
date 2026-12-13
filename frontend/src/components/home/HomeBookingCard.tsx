import { Minus, Plus } from 'lucide-react';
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
}: HomeBookingCardProps) {
  return (
    <section className="rise-in rounded-card bg-surface p-4 shadow-sm sm:p-5" style={{ animationDelay: '80ms' }}>
      <p className="text-xs font-semibold uppercase tracking-widest text-ink-muted">Plan a shared journey</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <LocationAutocomplete
          label="Pickup"
          value={pickup}
          placeholder="Choose a pickup point"
          suggestions={pickupPlaces}
          onChange={onPickup}
        />
        <LocationAutocomplete
          label="Destination"
          value={destination}
          placeholder="Where are you heading?"
          suggestions={destinationPlaces}
          onChange={onDestination}
        />
      </div>
      <div className="mt-2 grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className="rounded-control bg-field px-3 py-2.5">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Date</span>
          <input
            type="date"
            value={date}
            onChange={(event) => onDate(event.target.value)}
            className="mt-0.5 w-full bg-transparent text-sm font-medium outline-none"
          />
        </label>
        <label className="rounded-control bg-field px-3 py-2.5">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Departure</span>
          <input
            type="time"
            value={departure}
            onChange={(event) => onDeparture(event.target.value)}
            className="mt-0.5 w-full bg-transparent text-sm font-medium outline-none"
          />
        </label>
        <div className="rounded-control bg-field px-3 py-2.5">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">Seats</span>
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              aria-label="Fewer seats"
              className="flex size-8 items-center justify-center rounded-full bg-surface"
              onClick={() => onSeats(Math.max(1, seats - 1))}
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <span className="min-w-6 text-center text-sm font-semibold">{seats}</span>
            <button
              type="button"
              aria-label="More seats"
              className="flex size-8 items-center justify-center rounded-full bg-surface"
              onClick={() => onSeats(Math.min(4, seats + 1))}
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Button className="h-12 text-sm" withArrow loading={matching} onClick={onFindMatch}>
          Find a Match
        </Button>
        <Button className="h-12 text-sm" variant="secondary" loading={browsing} onClick={onBrowse}>
          Browse Partners
        </Button>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        Find a Match starts an automatic search. Browse Partners lets you review available students yourself.
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </section>
  );
}
