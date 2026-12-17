import type { OnboardingDraft } from '@/types/onboarding';

export const emptyDraft = (): OnboardingDraft => ({
  phone: '',
  phoneVerified: false,
  firstName: '',
  lastName: '',
  photoDataUrl: null,
  birthDate: { day: '', month: '', year: '' },
  gender: null,
  community: null,
  study: { universityId: '', degreeId: '', programmeId: '', academicYear: 'year-1', graduationYear: '' },
  universityEmail: '',
  generalEmail: '',
  emailVerified: false,
  preferences: {
    transport: 'cab',
    pickupRadius: '1km',
    travelWindow: 'evening',
    luggage: 'cabin-bag',
    matchPreference: 'campus-verified',
  },
  savedPlace: null,
  usualDestination: '',
  notifications: { locationEnabled: false, notificationsEnabled: false },
});
