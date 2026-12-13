import type {
  AppNotification,
  ExploreFilters,
  HomeFeed,
  TravelRequest,
  TravelRequestDraft,
} from '@/types/discovery';
import type { SessionUser } from '@/types/onboarding';

const REQUEST_KEY = 'rwm.previewTravelRequest';

const delay = (ms = 280) => new Promise((resolve) => window.setTimeout(resolve, ms));

/** Preview listings for UI review only. Replaced when discovery APIs are provided. */
const PREVIEW_REQUESTS: TravelRequest[] = [
  {
    id: 'req-ananya',
    name: 'Ananya Sharma',
    universityLabel: 'University Verified',
    community: 'university',
    matchPercent: 94,
    destination: 'CSMIA Terminal 2',
    pickup: 'IIT Main Gate',
    whenLabel: 'Today, 5:30 PM',
    seatsOpen: 1,
    distanceKm: 0.6,
  },
  {
    id: 'req-rohan',
    name: 'Rohan Kulkarni',
    universityLabel: 'University Verified',
    community: 'university',
    matchPercent: 88,
    destination: 'CSMIA Terminal 2',
    pickup: 'IIT Main Gate',
    whenLabel: 'Today, 5:30 PM',
    seatsOpen: 1,
    distanceKm: 0.8,
  },
  {
    id: 'req-meera',
    name: 'Meera Iyer',
    universityLabel: 'General Community',
    community: 'general',
    matchPercent: 81,
    destination: 'Dadar Station',
    pickup: 'Powai Plaza',
    whenLabel: 'Today, 6:15 PM',
    seatsOpen: 2,
    distanceKm: 1.4,
  },
];

const PREVIEW_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    section: 'today',
    title: 'New travel match',
    body: 'A nearby student is heading to CSMIA Terminal 2 around your time.',
    timeLabel: '2 min ago',
    isNew: true,
  },
  {
    id: 'n2',
    section: 'today',
    title: 'Invitation received',
    body: 'Someone travelling your way asked to share the next ride.',
    timeLabel: '18 min ago',
    isNew: true,
  },
  {
    id: 'n3',
    section: 'today',
    title: 'Group update',
    body: 'CSMIA T2 Evening Express now has 2 seats left.',
    timeLabel: '1 hr ago',
    isNew: false,
  },
  {
    id: 'n4',
    section: 'earlier',
    title: 'Trip reminder',
    body: 'Your saved campus pickup is set for this evening.',
    timeLabel: 'Yesterday',
    isNew: false,
  },
  {
    id: 'n5',
    section: 'earlier',
    title: 'Booking details shared',
    body: 'A travel partner shared the cab details for a completed plan.',
    timeLabel: 'Yesterday',
    isNew: false,
  },
  {
    id: 'n6',
    section: 'earlier',
    title: 'Seat reopened',
    body: 'One traveller stepped out of a group heading to the airport.',
    timeLabel: '2 days ago',
    isNew: false,
  },
];

const matchesFilters = (request: TravelRequest, filters: ExploreFilters): boolean => {
  const haystack = `${request.name} ${request.destination} ${request.pickup}`.toLowerCase();
  if (filters.query && !haystack.includes(filters.query.trim().toLowerCase())) return false;
  if (filters.destination && !request.destination.toLowerCase().includes(filters.destination.toLowerCase())) {
    return false;
  }
  if (filters.todayOnly && !request.whenLabel.toLowerCase().includes('today')) return false;
  if (filters.withinOneKm && request.distanceKm > 1) return false;
  if (filters.pickupDistance === 'within-1km' && request.distanceKm > 1) return false;
  if (filters.community === 'university' && request.community !== 'university') return false;
  if (filters.community === 'compatible' && request.community === 'university') {
    // Compatible communities still include campus-verified travellers in this preview set.
  }
  return true;
};

export const emptyExploreFilters = (): ExploreFilters => ({
  query: '',
  destination: '',
  date: '',
  departureWindow: '',
  pickupDistance: '',
  community: '',
  transport: '',
  todayOnly: false,
  withinOneKm: false,
});

export const devDiscoveryApi = {
  async getHomeFeed(user: SessionUser): Promise<HomeFeed> {
    await delay();
    const campus = user.community === 'university';
    return {
      locationLabel: campus ? (user.universityName ?? 'Campus') : 'Mumbai',
      pickupDefault: campus ? `${user.universityName ?? 'Campus'} Main Gate` : 'Search campus, station or address',
      nearbyCount: campus ? 6 : 4,
      activeGroup: campus
        ? {
            name: 'CSMIA T2 Evening Express',
            schedule: 'Today, 5:30 PM · IIT Main Gate → Terminal 2',
            seatsLeft: 2,
            confirmedCount: 3,
            fareHint: 'Est. ₹180 / seat',
          }
        : null,
      leavingSoon: [
        {
          id: 'leave-priya',
          name: 'Priya Nair',
          route: 'Hostel 16 → Bandra Terminus',
          timeLabel: '6:30 PM',
          matchPercent: 92,
        },
      ],
      popularDestinations: [
        { id: 'airport', name: 'CSMIA Terminal 2', detail: 'Airport · Mumbai' },
        { id: 'dadar', name: 'Dadar Station', detail: 'Railway station · Mumbai' },
      ],
    };
  },

  async listRequests(filters: ExploreFilters): Promise<TravelRequest[]> {
    await delay();
    return PREVIEW_REQUESTS.filter((request) => matchesFilters(request, filters));
  },

  async listNotifications(): Promise<AppNotification[]> {
    await delay();
    return PREVIEW_NOTIFICATIONS;
  },

  async saveTravelRequest(draft: TravelRequestDraft): Promise<void> {
    await delay();
    sessionStorage.setItem(REQUEST_KEY, JSON.stringify(draft));
  },

  getTravelRequest(): TravelRequestDraft | null {
    const raw = sessionStorage.getItem(REQUEST_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as TravelRequestDraft;
    } catch {
      return null;
    }
  },
};
