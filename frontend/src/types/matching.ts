import type { CommunityKind } from '@/components/ui/CommunityBadge';

export type SearchStatus =
  | 'initialising'
  | 'searching_nearby'
  | 'checking_destination'
  | 'checking_time'
  | 'finding_partners'
  | 'match_found'
  | 'no_matches'
  | 'cancelled'
  | 'expired'
  | 'error';

export interface PartnerCandidate {
  requestId: string;
  userId: string;
  name: string;
  photoDataUrl: string | null;
  community: CommunityKind;
  universityName: string | null;
  universityVerified: boolean;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  pickupDistanceKm: number | null;
  routeCompatibility: 'same_route' | 'similar_route';
  matchPercent: number;
  seatsAvailable: number;
}

export interface MatchSearch {
  id: string;
  userId: string;
  requestId: string;
  status: SearchStatus;
  radiusKm: number;
  startedAt: number;
  expiresAt: number;
  candidates: PartnerCandidate[];
  message: string;
}

export interface BrowsePartnerFilters {
  query: string;
  destination: string;
  date: string;
  departure: string;
  departureWindow: string;
  pickup: string;
  pickupDistance: string;
  community: '' | 'university' | 'general' | 'verified';
  seats: string;
  transport: string;
  sort: 'compatibility' | 'departure' | 'seats';
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface InvitationResult {
  id: string;
  status: InvitationStatus;
  toRequestId: string;
}

export interface InvitationView {
  id: string;
  status: InvitationStatus;
  direction: 'sent' | 'received';
  createdAt: number;
  respondedAt: number | null;
  partner: PartnerCandidate;
  groupId: string | null;
}

export interface InvitationInbox {
  sent: InvitationView[];
  received: InvitationView[];
}

export interface SavedTravelRequest {
  id: string;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  flexibilityMinutes: number;
  seats: number;
  shared?: boolean;
}

export const draftFromSavedRequest = (request: SavedTravelRequest) => ({
  pickup: request.pickup,
  destination: request.destination,
  date: request.date,
  departure: request.departure,
  flexibility: (request.flexibilityMinutes === 60 ? '60' : request.flexibilityMinutes === 30 ? '30' : '15') as
    | '15'
    | '30'
    | '60',
  seats: request.seats,
});

export const searchStatusLabel: Record<SearchStatus, string> = {
  initialising: 'Initialising search.',
  searching_nearby: 'Searching for nearby students.',
  checking_destination: 'Checking destination compatibility.',
  checking_time: 'Checking departure-time compatibility.',
  finding_partners: 'Finding compatible travel partners.',
  match_found: 'Compatible partner found.',
  no_matches: 'No matches currently available.',
  cancelled: 'Search cancelled.',
  expired: 'Search expired.',
  error: 'Search error.',
};
