import { Clock3 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import type { SessionExpiryReason } from '@/services/sessionExpiry';

const copyFor = (reason: SessionExpiryReason | null) => {
  if (reason === 'inactivity') {
    return {
      title: 'Your session expired after inactivity',
      body: 'For your security, Ride With Me signed you out. Log in again to continue from where you left off.',
    };
  }
  return {
    title: 'Your session has expired',
    body: 'Please log in again to continue. We will return you to this page after you sign in.',
  };
};

export function SessionExpiryModal({
  open,
  reason,
  onLoginAgain,
}: {
  open: boolean;
  reason: SessionExpiryReason | null;
  onLoginAgain: () => void;
}) {
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    buttonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') event.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  const copy = copyFor(reason);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-ink/40 p-4 sm:items-center" role="presentation">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-expiry-title"
        aria-describedby="session-expiry-body"
        className="pop-in w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-lg"
      >
        <IconTile icon={Clock3} />
        <h2 id="session-expiry-title" className="mt-4 text-2xl font-semibold text-ink">
          {copy.title}
        </h2>
        <p id="session-expiry-body" className="mt-2 text-sm leading-relaxed text-ink-muted">
          {copy.body}
        </p>
        <Button ref={buttonRef} className="mt-6" withArrow onClick={onLoginAgain}>
          Login Again
        </Button>
      </div>
    </div>
  );
}
