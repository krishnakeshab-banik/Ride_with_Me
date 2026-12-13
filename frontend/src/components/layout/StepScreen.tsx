import type { LucideIcon } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { IconTile } from '@/components/ui/IconTile';
import { BackButton } from './BackButton';
import { ProgressSegments } from './ProgressSegments';

export interface StepProgress {
  current: number;
  total: number;
}

interface StepScreenProps {
  onBack: () => void;
  progress?: StepProgress;
  headerLabel?: string;
  icon?: LucideIcon;
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  onSubmit?: () => void;
}

const padStep = (value: number) => String(value).padStart(2, '0');

export function StepScreen({
  onBack,
  progress,
  headerLabel,
  icon,
  eyebrow,
  title,
  description,
  children,
  footer,
  onSubmit,
}: StepScreenProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col">
      <header className="mb-6 flex items-center gap-3 sm:gap-4">
        <BackButton onClick={onBack} />
        {progress ? (
          <>
            <ProgressSegments {...progress} />
            <span className="shrink-0 text-xs tabular-nums text-ink-muted">
              {padStep(progress.current)}/{padStep(progress.total)}
            </span>
          </>
        ) : (
          <span className="text-xs font-semibold uppercase tracking-widest text-primary">{headerLabel}</span>
        )}
      </header>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          {icon && <IconTile icon={icon} />}
          {eyebrow && <p className="text-xs font-semibold uppercase tracking-widest text-primary">{eyebrow}</p>}
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{title}</h1>
          {description && <p className="text-base leading-relaxed text-ink-muted">{description}</p>}
        </div>
        {children}
      </div>

      {footer && (
        <footer className="sticky bottom-0 -mx-5 mt-8 flex flex-col gap-3 border-t border-line bg-surface/95 px-5 py-4 backdrop-blur sm:-mx-8 sm:px-8 md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:pb-0 md:pt-2 md:backdrop-blur-none">
          {footer}
        </footer>
      )}
    </form>
  );
}
