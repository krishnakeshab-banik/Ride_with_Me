import { Bus, CarFront, MapPin, Plane, TrainFront } from 'lucide-react';
import { cn } from '@/utils/cn';

type PlaceKind = 'airport' | 'station' | 'campus' | 'place';

const markerIcon = (marker: TravelMapMarker) => {
  if (marker.kind === 'pickup') return MapPin;
  if (marker.kind === 'journey') return CarFront;
  if (marker.placeKind === 'airport') return Plane;
  if (marker.placeKind === 'station') return TrainFront;
  if (marker.placeKind === 'campus') return Bus;
  const label = `${marker.label} ${marker.target ?? ''}`.toLowerCase();
  if (label.includes('airport') || label.includes('terminal')) return Plane;
  if (label.includes('station') || label.includes('terminus') || label.includes('metro')) return TrainFront;
  if (label.includes('campus') || label.includes('loop')) return Bus;
  return MapPin;
};

export interface TravelMapMarker {
  id: string;
  label: string;
  kind: 'pickup' | 'destination' | 'journey';
  x: number;
  y: number;
  count?: number;
  target?: string;
  placeKind?: PlaceKind;
}

interface CampusTravelMapProps {
  markers: TravelMapMarker[];
  selectedId?: string;
  onSelect: (marker: TravelMapMarker) => void;
}

export function CampusTravelMap({ markers, selectedId, onSelect }: CampusTravelMapProps) {
  return (
    <section className="rise-in rounded-card border border-line bg-surface p-4 shadow-sm" style={{ animationDelay: '180ms' }}>
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Campus travel map</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Select a pickup to update your start point, or a destination to filter partners.</p>
        </div>
        <span className="w-fit rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
          {markers.filter((marker) => marker.kind === 'journey').length} open journeys
        </span>
      </div>
      <div className="mb-3 flex flex-wrap gap-2 text-[11px] font-semibold">
        <span className="rounded-full bg-primary px-2 py-1 text-on-primary">Pickup</span>
        <span className="rounded-full bg-surface px-2 py-1 text-ink ring-1 ring-line">Destination</span>
        <span className="rounded-full bg-success px-2 py-1 text-on-primary">Open journey</span>
      </div>
      <div className="relative h-64 overflow-hidden rounded-control bg-map sm:h-72">
        <svg viewBox="0 0 320 180" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect width="320" height="180" fill="var(--color-map)" />
          <rect x="18" y="16" width="78" height="148" rx="12" fill="var(--color-map-block)" />
          <rect x="214" y="16" width="88" height="148" rx="12" fill="var(--color-map-block)" />
          <g stroke="var(--color-map-road)" strokeWidth="8" strokeLinecap="round" fill="none">
            <path d="M0 90L320 78" />
            <path d="M160 0L160 180" />
          </g>
          <path
            d="M58 128C96 118 118 96 160 88S228 62 262 46"
            fill="none"
            stroke="var(--color-map-route)"
            strokeWidth="3"
          />
        </svg>
        {markers.map((marker) => {
          const Icon = markerIcon(marker);
          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => onSelect(marker)}
              aria-pressed={selectedId === marker.id}
              title={marker.target ?? marker.label}
              className={cn(
                'absolute flex max-w-[9.5rem] -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold shadow-sm transition hover:-translate-y-[calc(50%+2px)]',
                marker.kind === 'pickup'
                  ? 'bg-primary text-on-primary'
                  : marker.kind === 'journey'
                    ? 'bg-success text-on-primary'
                    : 'bg-surface text-ink',
                selectedId === marker.id && 'ring-2 ring-primary',
              )}
              style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            >
              <Icon className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{marker.label}</span>
              {typeof marker.count === 'number' ? <span>{marker.count}</span> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
