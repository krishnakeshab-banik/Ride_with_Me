import { Check, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface SettingCardProps {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
  actionLabel: string;
  onAction: () => void;
  enabled?: boolean;
}

export function SettingCard({ icon: Icon, title, children, actionLabel, onAction, enabled }: SettingCardProps) {
  return (
    <section className="rounded-card border border-line bg-surface p-4 transition-colors">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-2">
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="text-sm leading-relaxed text-ink-muted">{children}</p>
          <button
            type="button"
            onClick={onAction}
            className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary transition-colors"
          >
            {enabled && <Check className="size-4" aria-hidden />}
            {enabled ? 'Enabled' : actionLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
