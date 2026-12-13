import { Bell, MapPin } from 'lucide-react';
import { useState } from 'react';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { SettingCard } from '@/components/ui/SettingCard';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { profileService } from '@/services/profileService';

export default function PermissionSettingsPage() {
  const { user } = useAuth();
  const [settings, setSettings] = useState(() => (user ? profileService.getSettings(user.id) : null));
  const [status, setStatus] = useState<string>();

  if (!user || !settings) return null;

  const save = (next: typeof settings) => {
    setSettings(profileService.saveSettings(user.id, next));
  };

  const requestLocation = () => {
    if (settings.locationEnabled) {
      save({ ...settings, locationEnabled: false });
      setStatus('Location is off for Ride With Me. The browser permission is unchanged.');
      return;
    }
    if (!navigator.geolocation) {
      setStatus('This browser does not support location access.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => {
        save({ ...settings, locationEnabled: true });
        setStatus('Location is enabled while using the website.');
      },
      () => setStatus('Location permission was not granted.'),
    );
  };

  const requestNotifications = async () => {
    if (settings.notificationsEnabled) {
      save({ ...settings, notificationsEnabled: false });
      setStatus('Journey notifications are off.');
      return;
    }
    if (!('Notification' in window)) {
      setStatus('This browser does not support notifications.');
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      save({ ...settings, notificationsEnabled: true });
      setStatus('Journey notifications are enabled where the browser allows them.');
    } else {
      setStatus('Notifications were not enabled.');
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Permissions"
        subtitle="Location and notifications stay optional."
        backTo={paths.appProfileSettings}
      />
      <SettingCard
        icon={MapPin}
        title="Location permissions"
        actionLabel="Enable location"
        enabled={settings.locationEnabled}
        onAction={requestLocation}
      >
        Used to find nearby pickups. You can turn this off here.
      </SettingCard>
      <SettingCard
        icon={Bell}
        title="Notifications"
        actionLabel="Enable notifications"
        enabled={settings.notificationsEnabled}
        onAction={() => void requestNotifications()}
      >
        Journey updates, invitations and reminders use the browser notification permission.
      </SettingCard>
      {status && (
        <p role="status" className="text-sm text-ink-muted">
          {status}
        </p>
      )}
    </div>
  );
}
