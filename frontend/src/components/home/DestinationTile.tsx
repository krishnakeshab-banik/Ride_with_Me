import type { LucideIcon } from 'lucide-react';
import { Bus, MapPin, Plane, TrainFront } from 'lucide-react';

type DestinationKind = 'airport' | 'station' | 'campus' | 'place';

interface DestinationTileProps {
  name: string;
  detail: string;
  icon: LucideIcon;
  kind?: DestinationKind;
  partnerCount?: number;
  compact?: boolean;
  dense?: boolean;
  selected?: boolean;
  onSelect: () => void;
  delayMs?: number;
}

export const destinationKindFor = (name: string, detail = ''): DestinationKind => {
  const text = `${name} ${detail}`.toLowerCase();
  if (text.includes('airport') || text.includes('terminal')) return 'airport';
  if (text.includes('station') || text.includes('terminus') || text.includes('railway') || text.includes('metro')) return 'station';
  if (text.includes('campus') || text.includes('loop') || text.includes('university') || text.includes('hostel')) return 'campus';
  return 'place';
};

export const destinationIconFor = (kind: DestinationKind): LucideIcon => {
  if (kind === 'airport') return Plane;
  if (kind === 'station') return TrainFront;
  if (kind === 'campus') return Bus;
  return MapPin;
};

export function DestinationTile({
  name,
  detail,
  icon: Icon,
  kind = 'place',
  partnerCount,
  compact = false,
  dense = false,
  selected = false,
  onSelect,
  delayMs = 0,
}: DestinationTileProps) {
  if (dense) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`rise-in flex min-h-[4.25rem] w-full items-center gap-2.5 rounded-card border bg-surface px-3 py-2 text-left shadow-sm transition duration-200 hover:border-primary-line hover:bg-primary-soft/40 ${
          selected ? 'border-primary bg-primary-soft/50' : 'border-line/70'
        }`}
        style={{ animationDelay: `${delayMs}ms` }}
      >
        <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
          <Icon className="size-4" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold leading-5">{name}</span>
          <span className="mt-0.5 block text-xs leading-4 text-ink-muted">{detail}</span>
        </span>
        {typeof partnerCount === 'number' ? (
          <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
            {partnerCount}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={
        compact
          ? `rise-in flex min-h-[10rem] w-full flex-col rounded-card border bg-surface p-2.5 text-left shadow-sm transition duration-200 hover:bg-primary-soft/35 ${
              selected ? 'border-primary' : 'border-line/70'
            }`
          : `rise-in flex min-h-[11.5rem] w-full flex-col rounded-card border bg-surface p-4 text-left shadow-sm transition duration-200 hover:border-primary-line hover:bg-primary-soft/30 ${
              selected ? 'border-primary bg-primary-soft/40' : 'border-line/70'
            }`
      }
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <span
        className={
          compact
            ? 'flex h-16 items-center justify-center rounded-control bg-primary-soft text-primary'
            : 'flex h-20 items-center justify-center rounded-control bg-primary-soft text-primary'
        }
        data-kind={kind}
      >
        <Icon className={compact ? 'size-7' : 'size-8'} aria-hidden />
      </span>
      {typeof partnerCount === 'number' ? (
        <span className={compact ? 'mt-2 self-start rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary' : 'mt-3 self-start rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary'}>
          {partnerCount} {partnerCount === 1 ? 'partner' : 'partners'}
        </span>
      ) : null}
      <span className={compact ? 'mt-1.5 text-sm font-semibold' : 'mt-3 font-semibold'}>{name}</span>
      <span className={compact ? 'mt-0.5 text-xs text-ink-muted' : 'mt-0.5 text-sm text-ink-muted'}>{detail}</span>
    </button>
  );
}
