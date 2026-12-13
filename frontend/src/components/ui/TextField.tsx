import type { LucideIcon } from 'lucide-react';
import { type InputHTMLAttributes, useId } from 'react';
import { cn } from '@/utils/cn';
import { controlShellClass, FieldWrapper } from './FieldWrapper';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  error?: string;
  hideLabel?: boolean;
  leadingIcon?: LucideIcon;
}

export function TextField({ label, error, hideLabel, leadingIcon: LeadingIcon, className, ...inputProps }: TextFieldProps) {
  const id = useId();

  return (
    <FieldWrapper label={label} htmlFor={id} error={error} hideLabel={hideLabel}>
      <div className={cn(controlShellClass, error ? 'border-danger' : 'border-transparent', className)}>
        {LeadingIcon && <LeadingIcon className="size-5 shrink-0 text-ink-muted" aria-hidden />}
        <input
          id={id}
          aria-invalid={Boolean(error)}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted/70"
          {...inputProps}
        />
      </div>
    </FieldWrapper>
  );
}
