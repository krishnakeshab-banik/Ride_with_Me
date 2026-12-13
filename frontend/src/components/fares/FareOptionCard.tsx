import { Clock3 } from 'lucide-react';
import type { FareOption } from '@/types/fare';
import { formatInr } from '@/utils/fareFormat';
import { cn } from '@/utils/cn';

interface FareOptionCardProps {
  option: FareOption;
  selected?: boolean;
  onSelect: () => void;
}

const providerTone: Record<FareOption['provider'], string> = {
  uber: 'bg-ink text-on-ink',
  ola: 'bg-success text-on-primary',
  rapido: 'bg-primary text-on-primary',
};

export function FareOptionCard({ option, selected = false, onSelect }: FareOptionCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        'flex w-full items-start gap-3 rounded-card border bg-surface p-4 text-left shadow-sm transition',
        selected || option.lowest ? 'border-primary' : 'border-transparent hover:border-primary-line',
      )}
    >
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-control text-sm font-bold', providerTone[option.provider])}>
        {option.providerName.slice(0, 1)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-start justify-between gap-3">
          <span>
            <span className="block font-semibold">{option.vehicleLabel}</span>
            <span className="mt-1 flex items-center gap-1 text-sm text-ink-muted">
              <Clock3 className="size-3.5" aria-hidden />
              About {option.etaMinutes} min
            </span>
          </span>
          <span className="text-right">
            <span className="block text-lg font-bold">{formatInr(option.breakdown.estimatedTotal)}</span>
            <span className="text-xs text-ink-muted">{formatInr(option.breakdown.estimatedShare)} / seat</span>
          </span>
        </span>
        {option.lowest && (
          <span className="mt-2 inline-flex rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
            Lowest estimate
          </span>
        )}
      </span>
    </button>
  );
}
