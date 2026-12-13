import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import {
  LUGGAGE_OPTIONS,
  MATCH_OPTIONS,
  PICKUP_RADIUS_OPTIONS,
  TRANSPORT_OPTIONS,
  TRAVEL_WINDOW_OPTIONS,
} from '@/constants/onboarding';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { profileService } from '@/services/profileService';
import type { TravelPreferences } from '@/types/onboarding';

export default function TravelPreferencesPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<TravelPreferences>(
    user ? profileService.getSettings(user.id).preferences : profileService.getSettings('').preferences,
  );
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const toggle = <K extends keyof TravelPreferences>(key: K, value: NonNullable<TravelPreferences[K]>) => {
    setSaved(false);
    setPreferences((current) => ({ ...current, [key]: current[key] === value ? null : value }));
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Travel Preferences"
        subtitle="Edit your defaults anytime."
        backTo={paths.appProfile}
      />
      <section className="flex flex-col gap-5 rounded-card bg-surface p-5 shadow-sm">
        <ChipGroup
          label="Transport mode"
          options={TRANSPORT_OPTIONS}
          selected={preferences.transport ? [preferences.transport] : []}
          onToggle={(value) => toggle('transport', value)}
        />
        <ChipGroup
          label="Maximum pickup distance"
          options={PICKUP_RADIUS_OPTIONS}
          selected={preferences.pickupRadius ? [preferences.pickupRadius] : []}
          onToggle={(value) => toggle('pickupRadius', value)}
        />
        <ChipGroup
          label="Preferred travel times"
          options={TRAVEL_WINDOW_OPTIONS}
          selected={preferences.travelWindow ? [preferences.travelWindow] : []}
          onToggle={(value) => toggle('travelWindow', value)}
        />
        <ChipGroup
          label="Luggage"
          options={LUGGAGE_OPTIONS}
          selected={preferences.luggage ? [preferences.luggage] : []}
          onToggle={(value) => toggle('luggage', value)}
        />
        <ChipGroup
          label="Community"
          options={MATCH_OPTIONS}
          selected={preferences.matchPreference ? [preferences.matchPreference] : []}
          onToggle={(value) => toggle('matchPreference', value)}
        />
      </section>
      <Button
        onClick={() => {
          profileService.saveSettings(user.id, { ...profileService.getSettings(user.id), preferences });
          setSaved(true);
          navigate(paths.appProfile);
        }}
      >
        Save preferences
      </Button>
      {saved && <p className="text-sm text-ink-muted">Preferences saved.</p>}
    </div>
  );
}
