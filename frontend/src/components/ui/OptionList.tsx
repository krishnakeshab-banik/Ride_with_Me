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
}

/** Vertical single-choice list with the radio treatment from the onboarding designs. */
export function OptionList<T extends string>({ label, options, value, onChange }: OptionListProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-3">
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
              'flex min-h-14 items-center gap-3 rounded-control border px-4 py-3 text-left transition duration-150',
              isSelected
                ? 'border-primary bg-primary-soft'
                : 'border-line bg-surface hover:border-primary-line hover:bg-primary-soft/40',
            )}
          >
            {option.leading}
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-ink">{option.label}</span>
              {option.description && <span className="block text-sm text-ink-muted">{option.description}</span>}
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
