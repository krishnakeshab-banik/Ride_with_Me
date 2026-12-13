import { MapPin } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TravelMapMarker {
  id: string;
  label: string;
  kind: 'pickup' | 'destination' | 'journey';
  x: number;
  y: number;
  count?: number;
}

interface CampusTravelMapProps {
  markers: TravelMapMarker[];
  selectedId?: string;
  onSelect: (marker: TravelMapMarker) => void;
}

export function CampusTravelMap({ markers, selectedId, onSelect }: CampusTravelMapProps) {
  return (
    <section className="rise-in rounded-card bg-surface p-4 shadow-sm" style={{ animationDelay: '180ms' }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight">Travel overview</h2>
          <p className="mt-0.5 text-xs text-ink-muted">Campus pickups, destinations and open journeys.</p>
        </div>
        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[11px] font-semibold text-primary">
          {markers.filter((marker) => marker.kind === 'journey').length} journeys
        </span>
      </div>
      <div className="relative h-48 overflow-hidden rounded-control bg-map sm:h-52">
        <svg viewBox="0 0 320 180" className="absolute inset-0 h-full w-full" aria-hidden>
          <rect width="320" height="180" fill="var(--color-map)" />
          <rect x="22" y="18" width="70" height="36" rx="8" fill="var(--color-map-block)" />
          <rect x="214" y="108" width="78" height="42" rx="8" fill="var(--color-map-block)" />
          <g stroke="var(--color-map-road)" strokeWidth="10" strokeLinecap="round" fill="none">
            <path d="M0 78L320 64" />
            <path d="M96 0L112 180" />
            <path d="M214 0L228 180" />
          </g>
          <path
            d="M48 138C92 128 118 96 158 88S228 62 268 48"
            fill="none"
            stroke="var(--color-map-route)"
            strokeWidth="3"
          />
        </svg>
        {markers.map((marker) => (
          <button
            key={marker.id}
            type="button"
            onClick={() => onSelect(marker)}
            aria-pressed={selectedId === marker.id}
            className={cn(
              'absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold shadow-sm transition hover:-translate-y-[calc(50%+2px)]',
              marker.kind === 'pickup'
                ? 'bg-primary text-on-primary'
                : marker.kind === 'journey'
                  ? 'bg-success text-on-primary'
                  : 'bg-surface text-ink',
              selectedId === marker.id && 'ring-2 ring-primary',
            )}
            style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          >
            <MapPin className="size-3" aria-hidden />
            <span className="max-w-24 truncate">{marker.label}</span>
            {typeof marker.count === 'number' ? <span>{marker.count}</span> : null}
          </button>
        ))}
      </div>
    </section>
  );
}
