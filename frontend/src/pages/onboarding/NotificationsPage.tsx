import { Bell, MapPin } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { SettingCard } from '@/components/ui/SettingCard';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { useAuth } from '@/context/AuthContext';
import { useOnboarding } from '@/context/OnboardingContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { profileService } from '@/services/profileService';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const { setSession } = useAuth();
  const [status, setStatus] = useState<string>();
  const { run, loading, error } = useAsyncAction(authService.completeOnboarding);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setStatus('This browser does not support location access.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => updateDraft({ notifications: { ...draft.notifications, locationEnabled: true } }),
      () => setStatus('Location permission was not granted. You can enable it later in Settings.'),
    );
  };

  const requestNotifications = async () => {
    if (!('Notification' in window)) {
      setStatus('This browser does not support notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      updateDraft({ notifications: { ...draft.notifications, notificationsEnabled: true } });
    } else {
      setStatus('Notifications were not enabled. You can change this later in Settings.');
    }
  };

  const finish = async () => {
    const result = await run(draft);
    if (!result.ok) return;
    profileService.saveFromDraft(result.data.user.id, draft);
    setSession(result.data);
    navigate(paths.signupReady, { replace: true });
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupLocation)}
      progress={{ current: 12, total: ONBOARDING_STEPS }}
      icon={Bell}
      eyebrow="You’re almost in"
      title="Stay in the loop."
      description="Choose what to enable. You can change both permissions anytime in Settings."
      footer={
        <>
          <Button withArrow loading={loading} onClick={() => void finish()}>
            Continue
          </Button>
          <Button variant="secondary" loading={loading} onClick={() => void finish()}>
            Not now
          </Button>
          {error && (
            <p role="alert" className="text-sm text-danger">
              {error.message}
            </p>
          )}
        </>
      }
    >
      <SettingCard
        icon={MapPin}
        title="Nearby travel matches"
        actionLabel="Enable location"
        enabled={draft.notifications.locationEnabled}
        onAction={requestLocation}
      >
        Location helps find pickups near you. It’s also used if you choose to share a trip.
      </SettingCard>
      <SettingCard
        icon={Bell}
        title="Journey updates"
        actionLabel="Enable notifications"
        enabled={draft.notifications.notificationsEnabled}
        onAction={() => void requestNotifications()}
      >
        Get notified by group messages and invitations where your browser allows them.
      </SettingCard>
      {status && (
        <p role="status" className="text-sm text-ink-muted">
          {status}
        </p>
      )}
    </StepScreen>
  );
}
