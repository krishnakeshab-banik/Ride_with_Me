import { GraduationCap, UserRound } from 'lucide-react';
import { cn } from '@/utils/cn';

export type RideMode = 'general' | 'university';

export function CommunityModeToggle({
  value,
  disabled,
  onChange,
}: {
  value: RideMode;
  disabled?: boolean;
  onChange: (mode: RideMode) => void;
}) {
  const student = value === 'university';

  return (
    <div
      role="tablist"
      aria-label="Ride mode"
      className="relative inline-grid h-8 w-[11.25rem] grid-cols-2 rounded-full border border-line bg-field p-0.5 shadow-sm"
    >
      <span
        aria-hidden
        className={cn(
          'absolute top-0.5 bottom-0.5 w-[calc(50%-0.15rem)] rounded-full bg-primary shadow-sm transition-transform duration-300 ease-out',
          student ? 'translate-x-[calc(100%+0.15rem)]' : 'translate-x-0',
        )}
      />
      <button
        type="button"
        role="tab"
        aria-selected={!student}
        disabled={disabled}
        onClick={() => onChange('general')}
        className={cn(
          'relative z-10 flex items-center justify-center gap-1 rounded-full px-1.5 text-[11px] font-semibold transition-colors',
          student ? 'text-ink-muted' : 'text-on-primary',
        )}
      >
        <UserRound className="size-3" aria-hidden />
        Normal
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={student}
        disabled={disabled}
        onClick={() => onChange('university')}
        className={cn(
          'relative z-10 flex items-center justify-center gap-1 rounded-full px-1.5 text-[11px] font-semibold transition-colors',
          student ? 'text-on-primary' : 'text-ink-muted',
        )}
      >
        <GraduationCap className="size-3" aria-hidden />
        Student
      </button>
    </div>
  );
}
