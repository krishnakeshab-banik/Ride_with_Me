import { ChevronRight, type LucideIcon } from 'lucide-react';

interface ActionRowProps {
  icon: LucideIcon;
  title: string;
  description: string;
  onClick: () => void;
}

export function ActionRow({ icon: Icon, title, description, onClick }: ActionRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-control border border-line bg-surface px-4 py-4 text-left transition duration-150 hover:border-primary-line hover:bg-primary-soft active:scale-[0.99]"
    >
      <span className="flex size-11 items-center justify-center rounded-control bg-primary-soft text-primary">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-semibold text-ink">{title}</span>
        <span className="block text-sm text-ink-muted">{description}</span>
      </span>
      <ChevronRight className="size-5 text-ink-muted" aria-hidden />
    </button>
  );
}
