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
}

export function RadarSearch({ status, radiusKm, pickup, destination, candidates }: RadarSearchProps) {
  const running = isSearchRunning(status) || status === 'no_matches';

  return (
    <div className="relative overflow-hidden rounded-card bg-[#e7efe4]">
      <div className="absolute inset-0">
        <div className="absolute left-[12%] top-[18%] h-16 w-24 rounded-xl bg-[#d5e4cc]" />
        <div className="absolute bottom-[22%] right-[10%] h-20 w-28 rounded-xl bg-[#d5e4cc]" />
        <div className="absolute left-0 top-[46%] h-3 w-full bg-white/85" />
        <div className="absolute left-[34%] top-0 h-full w-3 bg-white/85" />
        <div className="absolute right-[28%] top-0 h-full w-2 bg-white/70" />
      </div>

      <div className="relative flex h-80 items-center justify-center sm:h-96">
        {running &&
          [0, 1, 2].map((ring) => (
            <span
              key={ring}
              className="radar-wave absolute size-44 rounded-full border-2 border-primary/70"
              style={{ animationDelay: `${ring * 0.7}s` }}
            />
          ))}
        <span
          className="absolute rounded-full border border-primary/30 bg-primary/5 transition-all duration-500"
          style={{ width: `${Math.min(radiusKm, 8) * 28}px`, height: `${Math.min(radiusKm, 8) * 28}px` }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <span
            className={cn(
              'flex size-12 items-center justify-center rounded-full bg-primary text-white shadow-sm',
              running && 'soft-pulse',
            )}
          >
            <Navigation className="size-5" aria-hidden />
          </span>
          <span className="mt-2 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink">You · {pickup}</span>
        </div>

        {candidates.map((candidate, index) => (
          <div
            key={candidate.requestId}
            className="pop-in absolute z-10 flex flex-col items-center"
            style={{
              left: `${16 + ((index * 23) % 66)}%`,
              top: `${14 + ((index * 17) % 54)}%`,
            }}
          >
            <span className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-success text-xs font-semibold text-white shadow-sm">
              {candidate.name.slice(0, 1)}
            </span>
            <span className="mt-1 rounded-full bg-surface/90 px-2 py-0.5 text-[11px] font-semibold">{candidate.name}</span>
          </div>
        ))}

        <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-ink">
          <MapPin className="size-3.5 text-success" aria-hidden />
          {destination}
        </div>
        <div className="absolute bottom-4 left-4 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-primary">
          Search radius {radiusKm} km
        </div>
      </div>
    </div>
  );
}
