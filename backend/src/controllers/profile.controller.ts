import type { RequestHandler } from 'express';
import type { AuthedRequest } from '../middleware/requireAuth';
import { profileStore, type ProfileSettingsRecord } from '../profiles/profile.store';

const toSettings = (record: ProfileSettingsRecord) => ({
  about: record.about,
  preferences: record.preferences,
  locations: record.locations,
  locationEnabled: record.locationEnabled,
  notificationsEnabled: record.notificationsEnabled,
});

export const getProfileSettings: RequestHandler = (req, res, next) => {
  try {
    const { userId } = req as typeof req & AuthedRequest;
    res.json(toSettings(profileStore.get(userId)));
  } catch (err) {
    next(err);
  }
};

export const saveProfileSettings: RequestHandler = (req, res, next) => {
  try {
    const { userId } = req as typeof req & AuthedRequest;
    const body = req.body as {
      about?: string;
      preferences?: Record<string, unknown>;
      locations?: Array<Record<string, unknown>>;
      locationEnabled?: boolean;
      notificationsEnabled?: boolean;
    };
    const current = profileStore.get(userId);
    const saved = profileStore.save({
      userId,
      about: body.about ?? current.about,
      preferences: body.preferences ?? current.preferences,
      locations: body.locations ?? current.locations,
      locationEnabled: body.locationEnabled ?? current.locationEnabled,
      notificationsEnabled: body.notificationsEnabled ?? current.notificationsEnabled,
    });
    res.json(toSettings(saved));
  } catch (err) {
    next(err);
  }
};
