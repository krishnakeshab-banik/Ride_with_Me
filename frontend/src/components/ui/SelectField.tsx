import { ChevronDown, type LucideIcon } from 'lucide-react';
import { type SelectHTMLAttributes, useId } from 'react';
import { cn } from '@/utils/cn';
import type { Option } from '@/types/common';
import { controlShellClass, FieldWrapper } from './FieldWrapper';

interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'onChange'> {
  label: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  leadingIcon?: LucideIcon;
  compact?: boolean;
}

export function SelectField({
  label,
  options,
  value,
  onChange,
  placeholder,
  error,
  leadingIcon: LeadingIcon,
  compact = false,
  className,
  ...selectProps
}: SelectFieldProps) {
  const id = useId();

  return (
    <FieldWrapper label={label} htmlFor={id} error={error}>
      <div
        className={cn(
          controlShellClass,
          'relative',
          compact && 'gap-1 px-2 sm:gap-3 sm:px-4',
          error ? 'border-danger' : 'border-transparent',
          className,
        )}
      >
        {LeadingIcon && <LeadingIcon className="size-5 shrink-0 text-ink-muted" aria-hidden />}
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          className={cn(
            'h-full w-full min-w-0 flex-1 cursor-pointer appearance-none bg-transparent outline-none',
            compact ? 'pr-5 text-sm sm:pr-6 sm:text-base' : 'pr-6 text-base',
            value ? 'text-ink' : 'text-ink-muted/70',
          )}
          {...selectProps}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className={cn('pointer-events-none absolute size-5 text-ink-muted', compact ? 'right-2 sm:right-4' : 'right-4')}
          aria-hidden
        />
      </div>
    </FieldWrapper>
  );
}
