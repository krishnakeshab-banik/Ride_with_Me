import type { LucideIcon } from 'lucide-react';

type DestinationKind = 'airport' | 'station' | 'campus' | 'place';

interface DestinationTileProps {
  name: string;
  detail: string;
  icon: LucideIcon;
  kind?: DestinationKind;
  partnerCount?: number;
  compact?: boolean;
  onSelect: () => void;
  delayMs?: number;
}

function DestinationArt({ kind, compact = false }: { kind: DestinationKind; compact?: boolean }) {
  const artClass = compact ? 'h-11 w-full' : 'h-16 w-full';
  if (kind === 'airport') {
    return (
      <svg viewBox="0 0 160 72" className={artClass} aria-hidden>
        <rect width="160" height="72" rx="14" fill="var(--color-primary-soft)" />
        <path d="M18 48h124" stroke="var(--color-primary-line)" strokeWidth="3" />
        <path d="M28 46 78 22l18 10 36-8-8 18-28 6-22 10Z" fill="var(--color-primary)" opacity="0.9" />
        <circle cx="46" cy="50" r="4" fill="var(--color-ink)" />
        <circle cx="108" cy="50" r="4" fill="var(--color-ink)" />
      </svg>
    );
  }
  if (kind === 'station') {
    return (
      <svg viewBox="0 0 160 72" className={artClass} aria-hidden>
        <rect width="160" height="72" rx="14" fill="var(--color-field)" />
        <rect x="28" y="22" width="104" height="28" rx="8" fill="var(--color-primary)" />
        <rect x="38" y="28" width="22" height="12" rx="3" fill="var(--color-primary-soft)" />
        <rect x="68" y="28" width="22" height="12" rx="3" fill="var(--color-primary-soft)" />
        <rect x="98" y="28" width="22" height="12" rx="3" fill="var(--color-primary-soft)" />
        <circle cx="50" cy="54" r="5" fill="var(--color-ink)" />
        <circle cx="110" cy="54" r="5" fill="var(--color-ink)" />
      </svg>
    );
  }
  if (kind === 'campus') {
    return (
      <svg viewBox="0 0 160 72" className={artClass} aria-hidden>
        <rect width="160" height="72" rx="14" fill="var(--color-map)" />
        <rect x="34" y="28" width="28" height="28" rx="4" fill="var(--color-map-block)" />
        <rect x="68" y="18" width="36" height="38" rx="4" fill="var(--color-primary)" />
        <rect x="110" y="32" width="22" height="24" rx="4" fill="var(--color-map-block)" />
        <path d="M20 58h120" stroke="var(--color-map-road)" strokeWidth="6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 160 72" className={artClass} aria-hidden>
      <rect width="160" height="72" rx="14" fill="var(--color-map)" />
      <path d="M16 46c28-18 48-8 72-20s40-6 56 8" fill="none" stroke="var(--color-map-route)" strokeWidth="3" />
      <circle cx="48" cy="38" r="6" fill="var(--color-primary)" />
      <path d="M118 18c8 0 14 6 14 14 0 10-14 22-14 22s-14-12-14-22c0-8 6-14 14-14Z" fill="var(--color-success)" />
    </svg>
  );
}

export function DestinationTile({
  name,
  detail,
  icon: Icon,
  kind = 'place',
  partnerCount,
  compact = false,
  onSelect,
  delayMs = 0,
}: DestinationTileProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={
        compact
          ? 'rise-in flex min-h-[10rem] w-full flex-col rounded-card bg-surface p-2.5 text-left shadow-sm transition duration-200 hover:bg-primary-soft/35'
          : 'rise-in flex min-h-[12.5rem] w-full flex-col rounded-card bg-surface p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-primary-soft/35 active:translate-y-0'
      }
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <DestinationArt kind={kind} compact={compact} />
      <span className={compact ? 'mt-2 flex items-start justify-between gap-2' : 'mt-3 flex items-start justify-between gap-2'}>
        <span className={compact ? 'flex size-7 items-center justify-center rounded-control bg-primary-soft text-primary' : 'flex size-9 items-center justify-center rounded-control bg-primary-soft text-primary'}>
          <Icon className="size-4" aria-hidden />
        </span>
        {typeof partnerCount === 'number' ? (
          <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
            {partnerCount} {partnerCount === 1 ? 'partner' : 'partners'}
          </span>
        ) : null}
      </span>
      <span className={compact ? 'mt-1.5 truncate text-sm font-semibold' : 'mt-3 font-semibold'}>{name}</span>
      <span className={compact ? 'mt-0.5 truncate text-xs text-ink-muted' : 'mt-0.5 text-sm text-ink-muted'}>{detail}</span>
    </button>
  );
}
