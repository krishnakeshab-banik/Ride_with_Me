import { type ClipboardEvent, type KeyboardEvent, useRef } from 'react';
import { cn } from '@/utils/cn';

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  hasError?: boolean;
  label: string;
}

/** Segmented one-time-code input with auto-advance, backspace and paste support. */
export function OtpInput({ value, onChange, length = 6, hasError = false, label }: OtpInputProps) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, index) => value[index] ?? '');

  const focusAt = (index: number) => inputs.current[Math.min(Math.max(index, 0), length - 1)]?.focus();

  const setDigitAt = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    onChange(next.join(''));
  };

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    setDigitAt(index, digit);
    if (digit) focusAt(index + 1);
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Backspace' && !digits[index]) {
      focusAt(index - 1);
    } else if (event.key === 'ArrowLeft') {
      focusAt(index - 1);
    } else if (event.key === 'ArrowRight') {
      focusAt(index + 1);
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    if (!pasted) return;
    event.preventDefault();
    onChange(pasted);
    focusAt(pasted.length);
  };

  return (
    <div role="group" aria-label={label} className={cn('flex justify-between gap-2 sm:gap-3', hasError && 'shake')}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            inputs.current[index] = element;
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1}`}
          aria-invalid={hasError}
          maxLength={1}
          className={cn(
            'h-14 w-full min-w-0 rounded-control border bg-surface text-center text-xl font-semibold outline-none transition duration-150',
            hasError
              ? 'border-danger bg-danger-soft text-danger'
              : 'border-line text-ink focus:border-primary focus:bg-primary-soft',
          )}
        />
      ))}
    </div>
  );
}
