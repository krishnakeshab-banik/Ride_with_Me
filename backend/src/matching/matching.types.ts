export type CommunityKind = 'university' | 'general';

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

export interface RequesterProfile {
  id: string;
  name: string;
  photoDataUrl: string | null;
  community: CommunityKind;
  universityName: string | null;
  emailVerified: boolean;
  programmeLabel?: string | null;
  academicYear?: string | null;
  phone?: string | null;
}

export interface TravelRequestRecord {
  id: string;
  userId: string;
  name: string;
  photoDataUrl: string | null;
  community: CommunityKind;
  universityName: string | null;
  emailVerified: boolean;
  programmeLabel: string | null;
  academicYear: string | null;
  phone: string | null;
  pickup: string;
  destination: string;
  date: string;
  departure: string;
  flexibilityMinutes: number;
  seats: number;
  transport: string | null;
  shared: boolean;
  createdAt: number;
}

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

export interface BrowseFilters {
  query?: string;
  destination?: string;
  date?: string;
  departure?: string;
  departureWindow?: string;
  pickup?: string;
  pickupDistance?: string;
  community?: 'university' | 'general' | 'verified' | '';
  seats?: number;
  transport?: string;
  sort?: 'compatibility' | 'departure' | 'seats';
}

export interface MatchSearch {
  id: string;
  userId: string;
  requestId: string;
  status: SearchStatus;
  radiusKm: number;
  startedAt: number;
  stageStartedAt: number;
  expiresAt: number;
  candidates: PartnerCandidate[];
  message: string;
}

export type InvitationStatus = 'pending' | 'accepted' | 'declined';

export interface InvitationRecord {
  id: string;
  fromUserId: string;
  toUserId: string;
  toRequestId: string;
  fromRequestId: string;
  status: InvitationStatus;
  createdAt: number;
  respondedAt: number | null;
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
