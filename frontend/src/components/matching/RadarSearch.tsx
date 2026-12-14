import { MapPin, Navigation } from 'lucide-react';
import type { PartnerCandidate, SearchStatus } from '@/types/matching';
import { isSearchRunning } from '@/services/matchingService';
import { cn } from '@/utils/cn';

interface RadarSearchProps {
  status: SearchStatus;
  radiusKm: number;
  pickup: string;
  destination: string;
  candidates: PartnerCandidate[];
  className?: string;
}

const statusTone: Partial<Record<SearchStatus, string>> = {
  match_found: 'bg-success-soft text-success',
  no_matches: 'bg-primary-soft text-primary',
  cancelled: 'bg-field text-ink-muted',
  expired: 'bg-field text-ink-muted',
  error: 'bg-danger-soft text-danger',
};

export function RadarSearch({ status, radiusKm, pickup, destination, candidates, className }: RadarSearchProps) {
  const running = isSearchRunning(status) || status === 'no_matches';
  const chip = statusTone[status] ?? 'bg-primary-soft text-primary';

  return (
    <div className={cn('relative h-full overflow-hidden rounded-card bg-map shadow-sm', className)}>
      <div className="absolute inset-0">
        <div className="absolute left-[10%] top-[16%] h-20 w-28 rounded-2xl bg-map-block" />
        <div className="absolute bottom-[18%] right-[8%] h-24 w-32 rounded-2xl bg-map-block" />
        <div className="absolute left-[58%] top-[12%] h-14 w-20 rounded-2xl bg-map-block/80" />
        <div className="absolute left-0 top-[48%] h-3.5 w-full bg-map-road/90" />
        <div className="absolute left-[36%] top-0 h-full w-3.5 bg-map-road/90" />
        <div className="absolute right-[26%] top-0 h-full w-2.5 bg-map-road/75" />
        <svg viewBox="0 0 320 240" className="absolute inset-0 h-full w-full" aria-hidden>
          <path
            d="M78 168C118 150 148 118 188 102S248 78 268 58"
            fill="none"
            stroke="var(--color-map-route)"
            strokeWidth="3"
            strokeDasharray="7 8"
          />
        </svg>
      </div>

      <div className="relative flex h-[18rem] items-center justify-center sm:h-[20rem] lg:h-full lg:min-h-[16rem]">
        {running &&
          [0, 1, 2].map((ring) => (
            <span
              key={ring}
              className="radar-wave absolute size-48 rounded-full border-2 border-primary/60"
              style={{ animationDelay: `${ring * 0.7}s` }}
            />
          ))}
        <span
          className="absolute rounded-full border border-primary/25 bg-primary/5 transition-all duration-500"
          style={{ width: `${Math.min(radiusKm, 8) * 34}px`, height: `${Math.min(radiusKm, 8) * 34}px` }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <span
            className={cn(
              'flex size-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm',
              running && 'soft-pulse',
            )}
          >
            <Navigation className="size-5" aria-hidden />
          </span>
          <span className="mt-2 max-w-48 truncate rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm">
            You · {pickup}
          </span>
        </div>

        {candidates.map((candidate, index) => (
          <div
            key={candidate.requestId}
            className="pop-in absolute z-10 flex flex-col items-center"
            style={{
              left: `${18 + ((index * 23) % 62)}%`,
              top: `${16 + ((index * 17) % 50)}%`,
            }}
          >
            <span className="flex size-10 items-center justify-center rounded-full border-2 border-surface bg-success text-xs font-semibold text-on-primary shadow-sm">
              {candidate.name.slice(0, 1)}
            </span>
            <span className="mt-1 max-w-28 truncate rounded-full bg-surface/95 px-2 py-0.5 text-[11px] font-semibold shadow-sm">
              {candidate.name}
            </span>
          </div>
        ))}

        <div className="absolute left-4 top-4 rounded-full bg-surface/95 px-3 py-1 text-[11px] font-semibold shadow-sm">
          <span className={cn('rounded-full px-2 py-0.5', chip)}>
            {status === 'match_found'
              ? 'Match found'
              : status === 'no_matches'
                ? 'Still searching'
                : status === 'cancelled'
                  ? 'Cancelled'
                  : status === 'expired'
                    ? 'Expired'
                    : status === 'error'
                      ? 'Search error'
                      : 'Searching'}
          </span>
        </div>
        <div className="absolute right-4 top-4 flex max-w-[46%] items-center gap-2 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-ink shadow-sm">
          <MapPin className="size-3.5 shrink-0 text-primary" aria-hidden />
          <span className="truncate">{destination}</span>
        </div>
        <div className="absolute bottom-4 left-4 rounded-full bg-surface/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
          Search radius {radiusKm} km
        </div>
      </div>
    </div>
  );
}
