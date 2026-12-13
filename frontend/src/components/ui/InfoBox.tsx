import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type InfoBoxVariant = 'info' | 'success' | 'error';

interface InfoBoxProps {
  variant?: InfoBoxVariant;
  icon?: LucideIcon;
  title?: string;
  children?: ReactNode;
  className?: string;
  compact?: boolean;
}

const variantClasses: Record<InfoBoxVariant, { box: string; icon: string; title: string }> = {
  info: { box: 'bg-primary-soft', icon: 'text-primary', title: 'text-ink' },
  success: { box: 'bg-success-soft', icon: 'text-success', title: 'text-success' },
  error: { box: 'bg-danger-soft', icon: 'text-danger', title: 'text-danger' },
};

/** Tinted callout used for hints, success confirmations and validation messages. */
export function InfoBox({ variant = 'info', icon: Icon, title, children, className, compact = false }: InfoBoxProps) {
  const styles = variantClasses[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : undefined}
      className={cn('pop-in flex gap-3 rounded-card', compact ? 'items-center px-4 py-3' : 'p-4', styles.box, className)}
    >
      {Icon && <Icon className={cn('size-5 shrink-0', compact ? '' : 'mt-0.5', styles.icon)} aria-hidden />}
      <div className="flex flex-col gap-1 text-sm">
        {title && <p className={cn('font-semibold', styles.title)}>{title}</p>}
        {children && <div className="leading-relaxed text-ink-muted">{children}</div>}
      </div>
    </div>
  );
}
