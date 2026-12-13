import type { Option } from '@/types/common';
import { cn } from '@/utils/cn';

interface ChipGroupProps<T extends string> {
  label?: string;
  options: readonly Option<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
}

/** Pill-shaped toggles. The caller decides whether selection is single or multiple. */
export function ChipGroup<T extends string>({ label, options, selected, onToggle }: ChipGroupProps<T>) {
  return (
    <div className="flex flex-col gap-3">
      {label && <p className="text-sm font-medium text-ink">{label}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onToggle(option.value)}
              className={cn(
                'h-11 rounded-full border px-4 text-sm font-medium transition duration-150 active:scale-[0.98]',
                isSelected
                  ? 'border-primary bg-primary-soft text-primary'
                  : 'border-line bg-surface text-ink hover:border-primary-line',
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
