import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/utils/cn';

interface MemberRowProps {
  name: string;
  photoDataUrl?: string | null;
  subtitle: string;
  status: string;
  tone?: 'success' | 'pending';
  actionLabel?: string;
  onAction?: () => void;
}

export function MemberRow({
  name,
  photoDataUrl,
  subtitle,
  status,
  tone = 'success',
  actionLabel,
  onAction,
}: MemberRowProps) {
  return (
    <div className="flex items-center gap-3 rounded-control px-1 py-2">
      <Avatar name={name} src={photoDataUrl} className="size-11 text-sm" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-ink-muted">{subtitle}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-semibold',
            tone === 'success' ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary',
          )}
        >
          {status}
        </span>
        {actionLabel && onAction && (
          <button type="button" onClick={onAction} className="text-xs font-semibold text-primary">
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}
