import type { Option } from '@/types/common';
import type {
  AcademicYear,
  DegreeId,
  Gender,
  LuggagePreference,
  MatchPreference,
  PickupRadius,
  TransportMode,
  TravelWindow,
} from '@/types/onboarding';

export const COUNTRY_CODE = '+91';
export const PHONE_DIGITS = 10;
export const OTP_LENGTH = 6;
export const OTP_RESEND_SECONDS = 24;
export const MIN_AGE = 18;
export const MAX_OTP_ATTEMPTS = 6;
export const ONBOARDING_STEPS = 12;

/** Preview-only code that demonstrates the error state from the designs. */
export const MOCK_INVALID_OTP = '000000';

export const GENDER_OPTIONS: readonly Option<Gender>[] = [
  { value: 'woman', label: 'Woman' },
  { value: 'man', label: 'Man' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'self-described', label: 'Self-describe' },
  { value: 'prefer-not', label: 'Prefer not to say' },
];

export const DEGREE_OPTIONS: readonly Option<DegreeId>[] = [
  { value: 'btech', label: 'B.Tech' },
  { value: 'be', label: 'B.E.' },
  { value: 'mtech', label: 'M.Tech' },
  { value: 'mba', label: 'MBA' },
  { value: 'other', label: 'Other' },
];

export const ACADEMIC_YEAR_OPTIONS: readonly Option<AcademicYear>[] = [
  { value: 'year-1', label: 'Year 1' },
  { value: 'year-2', label: 'Year 2' },
  { value: 'year-3', label: 'Year 3' },
  { value: 'year-4', label: 'Year 4' },
];

export const TRANSPORT_OPTIONS: readonly Option<TransportMode>[] = [
  { value: 'cab', label: 'Cab' },
  { value: 'auto', label: 'Auto' },
  { value: 'metro', label: 'Metro' },
];

export const PICKUP_RADIUS_OPTIONS: readonly Option<PickupRadius>[] = [
  { value: '500m', label: '500 m' },
  { value: '1km', label: '1 km' },
  { value: '2km', label: '2 km' },
];

export const TRAVEL_WINDOW_OPTIONS: readonly Option<TravelWindow>[] = [
  { value: 'morning', label: 'Morning' },
  { value: 'afternoon', label: 'Afternoon' },
  { value: 'evening', label: 'Evening' },
];

export const LUGGAGE_OPTIONS: readonly Option<LuggagePreference>[] = [
  { value: 'cabin-bag', label: 'Cabin bag' },
  { value: 'carry-on', label: 'Carry-on bag' },
];

export const MATCH_OPTIONS: readonly Option<MatchPreference>[] = [
  { value: 'campus-verified', label: 'Campus verified' },
  { value: 'general-community', label: 'Compatible communities' },
];

export const PLACE_FILTERS = ['Hostel', 'Main gate', 'Metro', 'Railway station', 'Airport', 'Campus'] as const;

export type PlaceFilter = (typeof PLACE_FILTERS)[number];

export const MONTH_OPTIONS: readonly Option[] = [
  { value: '1', label: 'January' },
  { value: '2', label: 'February' },
  { value: '3', label: 'March' },
  { value: '4', label: 'April' },
  { value: '5', label: 'May' },
  { value: '6', label: 'June' },
  { value: '7', label: 'July' },
  { value: '8', label: 'August' },
  { value: '9', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export const PROGRAMME_OPTIONS: readonly Option[] = [
  { value: 'cse', label: 'Computer Science & Engineering' },
  { value: 'ece', label: 'Electronics & Communication' },
  { value: 'me', label: 'Mechanical Engineering' },
  { value: 'ce', label: 'Civil Engineering' },
  { value: 'ee', label: 'Electrical Engineering' },
  { value: 'it', label: 'Information Technology' },
  { value: 'bba', label: 'Business Administration' },
  { value: 'bcom', label: 'Commerce' },
  { value: 'ba', label: 'Arts & Humanities' },
  { value: 'bsc', label: 'Science' },
  { value: 'other', label: 'Other' },
];
