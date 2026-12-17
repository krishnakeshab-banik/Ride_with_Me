import { queueSave } from '../db/persistQueue';

export interface ProfileSettingsRecord {
  userId: string;
  about: string;
  preferences: Record<string, unknown>;
  locations: Array<Record<string, unknown>>;
  locationEnabled: boolean;
  notificationsEnabled: boolean;
}

const profiles = new Map<string, ProfileSettingsRecord>();

const emptySettings = (userId: string): ProfileSettingsRecord => ({
  userId,
  about: '',
  preferences: {},
  locations: [],
  locationEnabled: false,
  notificationsEnabled: false,
});

export const profileStore = {
  get(userId: string) {
    return profiles.get(userId) ?? emptySettings(userId);
  },
  save(settings: ProfileSettingsRecord) {
    profiles.set(settings.userId, settings);
    queueSave('profiles');
    return settings;
  },
  delete(userId: string) {
    profiles.delete(userId);
    queueSave('profiles');
  },
  list() {
    return [...profiles.values()];
  },
  hydrate(records: ProfileSettingsRecord[]) {
    profiles.clear();
    for (const record of records) profiles.set(record.userId, record);
  },
  reset() {
    profiles.clear();
  },
};
