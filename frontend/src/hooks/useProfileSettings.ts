import { useEffect, useState } from 'react';
import { emptyProfileSettings, profileService } from '@/services/profileService';
import type { ProfileSettings } from '@/types/profile';

export const useProfileSettings = (userId?: string): ProfileSettings => {
  const [settings, setSettings] = useState(() => (userId ? profileService.getSettings(userId) : emptyProfileSettings()));

  useEffect(() => {
    const sync = () => setSettings(userId ? profileService.getSettings(userId) : emptyProfileSettings());
    window.addEventListener('rwm:profile-settings', sync);
    sync();
    return () => window.removeEventListener('rwm:profile-settings', sync);
  }, [userId]);

  return settings;
};
