import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/utils/cn';

interface HomePanelProps {
  title: string;
  actionLabel?: string;
  actionTo?: string;
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function HomePanel({ title, actionLabel, actionTo, children, className, delayMs = 0 }: HomePanelProps) {
  return (
    <section
      className={cn('rise-in rounded-card bg-surface p-5 shadow-sm', className)}
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
        {actionLabel && actionTo ? (
          <Link to={actionTo} className="text-sm font-semibold text-primary transition hover:text-primary-hover">
            {actionLabel}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}
