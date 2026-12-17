import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface OptionListItem<T extends string> {
  value: T;
  label: string;
  description?: string;
  leading?: ReactNode;
}

interface OptionListProps<T extends string> {
  label: string;
  options: readonly OptionListItem<T>[];
  value: T | null;
  onChange: (value: T) => void;
  compact?: boolean;
}

/** Vertical single-choice list with the radio treatment from the onboarding designs. */
export function OptionList<T extends string>({
  label,
  options,
  value,
  onChange,
  compact = false,
}: OptionListProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('flex flex-col', compact ? 'gap-2' : 'gap-3')}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              'flex items-center rounded-control border text-left transition duration-150',
              compact ? 'min-h-12 gap-2.5 px-3 py-2' : 'min-h-14 gap-3 px-4 py-3',
              isSelected
                ? 'border-primary bg-primary-soft'
                : 'border-line bg-surface hover:border-primary-line hover:bg-primary-soft/40',
            )}
          >
            {option.leading}
            <span className="min-w-0 flex-1">
              <span className={cn('block font-medium text-ink', compact ? 'text-sm' : 'text-base')}>{option.label}</span>
              {option.description && (
                <span className={cn('block text-ink-muted', compact ? 'text-xs' : 'text-sm')}>{option.description}</span>
              )}
            </span>
            <span
              aria-hidden
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors',
                isSelected ? 'border-primary' : 'border-line',
              )}
            >
              <span
                className={cn(
                  'size-2.5 rounded-full bg-primary transition-transform duration-150',
                  isSelected ? 'scale-100' : 'scale-0',
                )}
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
