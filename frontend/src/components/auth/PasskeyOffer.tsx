import { Fingerprint } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { IconTile } from '@/components/ui/IconTile';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';

export function PasskeyOffer({
  onDone,
}: {
  onDone: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  const addPasskey = async () => {
    setLoading(true);
    setError(undefined);
    try {
      await authService.registerPasskey();
      onDone();
    } catch (caught) {
      const apiError = toApiError(caught);
      if (apiError.code === 'PASSKEY_CANCELLED') {
        onDone();
        return;
      }
      setError(apiError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 p-4 sm:items-center">
      <div className="pop-in w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-lg">
        <IconTile icon={Fingerprint} />
        <h2 className="mt-4 text-2xl font-semibold text-ink">Add a passkey for next time</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          Use fingerprint, Face ID, Windows Hello or your device PIN to sign in faster. Email login stays available.
        </p>
        {error ? (
          <p role="alert" className="mt-3 text-sm text-danger">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3">
          <Button loading={loading} onClick={() => void addPasskey()}>
            Save a passkey
          </Button>
          <Button variant="secondary" onClick={onDone}>
            Not now
          </Button>
        </div>
      </div>
    </div>
  );
}
