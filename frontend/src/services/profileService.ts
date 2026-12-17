import type { OnboardingDraft, TravelPreferences } from '@/types/onboarding';
import type { ProfileSettings } from '@/types/profile';

const SETTINGS_KEY = 'rwm.previewProfileSettings';

const emptyPreferences = (): TravelPreferences => ({
  transport: null,
  pickupRadius: null,
  travelWindow: null,
  luggage: null,
  matchPreference: null,
});

export const emptyProfileSettings = (): ProfileSettings => ({
  about: '',
  preferences: emptyPreferences(),
  locations: [],
  homePlace: null,
  customizeComplete: false,
  locationEnabled: false,
  notificationsEnabled: false,
});

const readAll = (): Record<string, ProfileSettings> => {
  const raw = localStorage.getItem(SETTINGS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, ProfileSettings>;
  } catch {
    return {};
  }
};

const writeAll = (value: Record<string, ProfileSettings>) => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(value));
};

/** Browser-only profile settings until account APIs are connected. */
export const profileService = {
  getSettings(userId: string): ProfileSettings {
    const saved = readAll()[userId];
    if (!saved) return emptyProfileSettings();
    return {
      ...emptyProfileSettings(),
      ...saved,
      preferences: { ...emptyPreferences(), ...saved.preferences },
      locations: saved.locations ?? [],
      homePlace: saved.homePlace ?? null,
      customizeComplete: Boolean(saved.customizeComplete),
    };
  },

  saveSettings(userId: string, settings: ProfileSettings): ProfileSettings {
    const all = readAll();
    all[userId] = settings;
    writeAll(all);
    return settings;
  },

  saveFromDraft(userId: string, draft: OnboardingDraft): ProfileSettings {
    const current = profileService.getSettings(userId);
    return profileService.saveSettings(userId, {
      ...current,
      preferences: draft.preferences,
      locations: draft.savedPlace ? [draft.savedPlace] : current.locations,
      homePlace: draft.savedPlace ?? current.homePlace,
      locationEnabled: draft.notifications.locationEnabled,
      notificationsEnabled: draft.notifications.notificationsEnabled,
    });
  },

  deleteForUser(userId: string): void {
    const all = readAll();
    delete all[userId];
    writeAll(all);
  },
};
