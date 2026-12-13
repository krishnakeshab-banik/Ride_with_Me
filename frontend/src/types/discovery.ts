import type { CommunityKind } from '@/components/ui/CommunityBadge';

export type TransportPreference = 'shared-cab' | 'auto' | 'metro';
export type TimeFlexibility = '15' | '30' | '60';

export interface TravelRequest {
  id: string;
  name: string;
  universityLabel: string;
  community: CommunityKind;
  matchPercent: number;
  destination: string;
  pickup: string;
  whenLabel: string;
  seatsOpen: number;
  distanceKm: number;
}

export interface ExploreFilters {
  query: string;
  destination: string;
  date: string;
  departureWindow: string;
  pickupDistance: string;
  community: string;
  transport: string;
  todayOnly: boolean;
  withinOneKm: boolean;
}

export interface AppNotification {
  id: string;
  section: 'today' | 'earlier';
  title: string;
  body: string;
  timeLabel: string;
  isNew: boolean;
}

export interface ActiveGroup {
  name: string;
  schedule: string;
  seatsLeft: number;
  confirmedCount: number;
  fareHint: string;
}

export interface LeavingSoonItem {
  id: string;
  name: string;
  route: string;
  timeLabel: string;
  matchPercent: number;
}

export interface PopularDestination {
  id: string;
  name: string;
  detail: string;
}

export interface HomeFeed {
  locationLabel: string;
  pickupDefault: string;
  nearbyCount: number;
  activeGroup: ActiveGroup | null;
  leavingSoon: LeavingSoonItem[];
  popularDestinations: PopularDestination[];
}

export interface TravelRequestDraft {
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  flexibility: TimeFlexibility;
  seats: number;
}
