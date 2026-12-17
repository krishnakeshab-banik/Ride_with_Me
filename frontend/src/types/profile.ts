import type { SavedPlace, TravelPreferences } from '@/types/onboarding';

export interface ProfileSettings {
  about: string;
  preferences: TravelPreferences;
  locations: SavedPlace[];
  homePlace: SavedPlace | null;
  customizeComplete: boolean;
  locationEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface ProfileSummary {
  completedJourneys: number;
  ratingCount: number;
  averageRating: number | null;
}

export interface ProfileUpdate {
  firstName: string;
  lastName: string;
  photoDataUrl: string | null;
  programmeLabel: string | null;
  academicYear: import('@/types/onboarding').AcademicYear | null;
}
