import { type ChangeEvent, useId } from 'react';
import { COUNTRY_CODE } from '@/constants/onboarding';
import { digitsOnly, formatPhone } from '@/utils/phone';
import { cn } from '@/utils/cn';
import { controlShellClass, FieldWrapper } from './FieldWrapper';

interface PhoneFieldProps {
  label: string;
  value: string;
  onChange: (digits: string) => void;
  error?: string;
}

export function PhoneField({ label, value, onChange, error }: PhoneFieldProps) {
  const id = useId();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(digitsOnly(event.target.value).slice(0, 10));
  };

  return (
    <FieldWrapper label={label} htmlFor={id} error={error}>
      <div className={cn(controlShellClass, error ? 'border-danger' : 'border-transparent')}>
        <span className="shrink-0 text-base font-medium text-ink">{COUNTRY_CODE}</span>
        <span className="h-6 w-px bg-line" aria-hidden />
        <input
          id={id}
          value={formatPhone(value)}
          onChange={handleChange}
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          aria-invalid={Boolean(error)}
          className="h-full min-w-0 flex-1 bg-transparent text-base tracking-wide text-ink outline-none placeholder:text-ink-muted/70"
        />
      </div>
    </FieldWrapper>
  );
}
