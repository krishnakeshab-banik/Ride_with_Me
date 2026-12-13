import type { ReactNode } from 'react';

interface FieldWrapperProps {
  label: string;
  htmlFor: string;
  error?: string;
  hideLabel?: boolean;
  children: ReactNode;
}

/** Shared label and error message layout for form controls. */
export function FieldWrapper({ label, htmlFor, error, hideLabel = false, children }: FieldWrapperProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={htmlFor} className={hideLabel ? 'sr-only' : 'text-sm font-medium text-ink'}>
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Class names shared by every text-like control so they look identical. */
export const controlShellClass =
  'flex h-14 w-full items-center gap-3 rounded-control border bg-field px-4 transition-colors focus-within:border-primary';
