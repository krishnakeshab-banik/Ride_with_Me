import { BadgeCheck, Users } from 'lucide-react';
import { cn } from '@/utils/cn';

export type CommunityKind = 'university' | 'general';

/** Verification label: green "University Verified" or neutral "General Community". */
export function CommunityBadge({ kind }: { kind: CommunityKind }) {
  const isUniversity = kind === 'university';
  const Icon = isUniversity ? BadgeCheck : Users;

  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold',
        isUniversity ? 'bg-success-soft text-success' : 'border border-line bg-canvas text-ink-muted',
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {isUniversity ? 'University Verified' : 'General Community'}
    </span>
  );
}
