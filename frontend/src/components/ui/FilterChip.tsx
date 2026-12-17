import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export function FilterChip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-sm font-semibold transition',
        active ? 'border-primary bg-primary-soft text-primary' : 'border-line bg-surface text-ink',
      )}
    >
      {children}
    </button>
  );
}
