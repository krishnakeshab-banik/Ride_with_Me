import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { toApiError } from '@/services/ApiError';
import { authService } from '@/services/authService';
import { profileService } from '@/services/profileService';

export default function DeleteAccountPage() {
  const navigate = useNavigate();
  const { user, setSession } = useAuth();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const remove = async () => {
    setLoading(true);
    setError(undefined);
    try {
      profileService.deleteForUser(user.id);
      await authService.deleteAccount();
      setSession(null);
      navigate(paths.splash, { replace: true });
    } catch (caught) {
      setError(toApiError(caught).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Delete account"
        subtitle="This removes the preview account stored in this browser."
        backTo={paths.appProfileSettings}
      />
      <section className="rounded-card bg-surface p-5 shadow-sm">
        <p className="text-ink-muted">
          Deleting the account signs you out and removes the local profile for this phone number. Matching, groups and
          trips already stored by the development server stay until that server restarts.
        </p>
        {!confirming ? (
          <Button className="mt-5" variant="secondary" onClick={() => setConfirming(true)}>
            Continue to delete
          </Button>
        ) : (
          <Button className="mt-5" loading={loading} onClick={() => void remove()}>
            Delete this account
          </Button>
        )}
      </section>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
