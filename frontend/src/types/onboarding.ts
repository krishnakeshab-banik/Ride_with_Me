import type { CommunityKind } from '@/components/ui/CommunityBadge';

export type Gender = 'woman' | 'man' | 'non-binary' | 'self-described' | 'prefer-not';
export type DegreeId = 'btech' | 'be' | 'mtech' | 'mba' | 'other';
export type AcademicYear = 'year-1' | 'year-2' | 'year-3' | 'year-4';
export type TransportMode = 'cab' | 'auto' | 'metro';
export type PickupRadius = '500m' | '1km' | '2km';
export type TravelWindow = 'morning' | 'afternoon' | 'evening';
export type LuggagePreference = 'cabin-bag' | 'carry-on';
export type MatchPreference = 'campus-verified' | 'general-community';

export interface BirthDate {
  day: string;
  month: string;
  year: string;
}

export interface StudyDetails {
  universityId: string;
  degreeId: DegreeId | '';
  programmeId: string;
  academicYear: AcademicYear;
  graduationYear: string;
}

export interface TravelPreferences {
  transport: TransportMode | null;
  pickupRadius: PickupRadius | null;
  travelWindow: TravelWindow | null;
  luggage: LuggagePreference | null;
  matchPreference: MatchPreference | null;
}

export interface SavedPlace {
  id: string;
  name: string;
  address: string;
}

export interface NotificationSettings {
  locationEnabled: boolean;
  notificationsEnabled: boolean;
}

export interface OnboardingDraft {
  phone: string;
  phoneVerified: boolean;
  firstName: string;
  lastName: string;
  photoDataUrl: string | null;
  birthDate: BirthDate;
  gender: Gender | null;
  community: CommunityKind | null;
  study: StudyDetails;
  universityEmail: string;
  generalEmail: string;
  emailVerified: boolean;
  preferences: TravelPreferences;
  savedPlace: SavedPlace | null;
  usualDestination: string;
  notifications: NotificationSettings;
}

export interface SessionUser {
  id: string;
  phone: string;
  firstName: string;
  lastName: string;
  photoDataUrl: string | null;
  community: CommunityKind;
  universityName: string | null;
  degreeLabel: string | null;
  programmeLabel: string | null;
  academicYear: AcademicYear | null;
  email: string;
  emailVerified: boolean;
  campusEmail: string | null;
  campusVerified: boolean;
  usualDestination: string | null;
  onboardingComplete: boolean;
}

export interface AuthSession {
  token: string;
  refreshToken?: string;
  user: SessionUser;
}
