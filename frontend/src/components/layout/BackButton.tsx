import { ArrowLeft } from 'lucide-react';

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Go back"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-ink shadow-sm transition-colors hover:bg-primary-soft"
    >
      <ArrowLeft className="size-5" aria-hidden />
    </button>
  );
}
