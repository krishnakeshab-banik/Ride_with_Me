import { groupService } from '../groups/group.service';
import { matchingStore } from '../matching/matching.store';
import type { TravelRequestRecord } from '../matching/matching.types';
import { supabaseAdmin } from '../config/supabase';
import { tripService } from '../trips/trip.service';

export interface HomeFeed {
  locationLabel: string;
  pickupDefault: string;
  nearbyCount: number;
  activeGroup: {
    name: string;
    schedule: string;
    seatsLeft: number;
    confirmedCount: number;
    fareHint: string;
  } | null;
  leavingSoon: Array<{
    id: string;
    name: string;
    route: string;
    timeLabel: string;
    matchPercent: number;
  }>;
  popularDestinations: Array<{
    id: string;
    name: string;
    detail: string;
  }>;
}

export interface DiscoveryRequest {
  id: string;
  name: string;
  universityLabel: string;
  community: 'university' | 'general';
  matchPercent: number;
  destination: string;
  pickup: string;
  whenLabel: string;
  seatsOpen: number;
  distanceKm: number;
}

export interface AppNotification {
  id: string;
  section: 'today' | 'earlier';
  title: string;
  body: string;
  timeLabel: string;
  isNew: boolean;
}

const DEFAULT_DESTINATIONS = [
  { id: 'airport', name: 'CSMIA Terminal 2', detail: 'Airport · Mumbai' },
  { id: 'dadar', name: 'Dadar Station', detail: 'Railway station · Mumbai' },
  { id: 'bandra', name: 'Bandra Terminus', detail: 'Railway station · Mumbai' },
];

const subjectOf = (userId: string) => (userId.startsWith('dev-') ? userId.slice(4) : userId);

const formatWhen = (date: string, departure: string) => {
  const time = departure || '';
  if (!date) return time;
  const today = new Date();
  const isoToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const dayLabel = date === isoToday ? 'Today' : date;
  return time ? `${dayLabel}, ${time}` : dayLabel;
};

const relativeLabel = (timestamp: number) => {
  const minutes = Math.max(1, Math.round((Date.now() - timestamp) / 60_000));
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
};

const sectionFor = (timestamp: number): 'today' | 'earlier' =>
  Date.now() - timestamp < 24 * 60 * 60 * 1000 ? 'today' : 'earlier';

const toDiscoveryRequest = (request: TravelRequestRecord): DiscoveryRequest => ({
  id: request.id,
  name: request.name,
  universityLabel: request.community === 'university' && request.emailVerified ? 'University Verified' : 'General Community',
  community: request.community,
  matchPercent: 0,
  destination: request.destination,
  pickup: request.pickup,
  whenLabel: formatWhen(request.date, request.departure),
  seatsOpen: request.seats,
  distanceKm: 0,
});

const profileFromToken = async (userId: string) => {
  if (!supabaseAdmin) return null;
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  const meta = (data.user?.user_metadata ?? {}) as Record<string, unknown>;
  return {
    community: meta.community === 'university' ? ('university' as const) : ('general' as const),
    universityName: typeof meta.universityName === 'string' ? meta.universityName : null,
  };
};

export const discoveryService = {
  async getHomeFeed(userId: string): Promise<HomeFeed> {
    const subject = subjectOf(userId);
    const profile = await profileFromToken(subject);
    const ownRequest = matchingStore.requestForUser(subject);
    const others = matchingStore.listRequests().filter((request) => request.userId !== subject);
    const campus = profile?.community === 'university' || ownRequest?.community === 'university';
    const universityName = profile?.universityName ?? ownRequest?.universityName ?? null;
    const groups = groupService.listGroups(subject);
    const group = groups[0] ?? null;

    const destinationCounts = new Map<string, number>();
    for (const request of others) {
      destinationCounts.set(request.destination, (destinationCounts.get(request.destination) ?? 0) + 1);
    }
    const popularFromRequests = [...destinationCounts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 3)
      .map(([name]) => ({
        id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        name,
        detail: name.toLowerCase().includes('terminal') || name.toLowerCase().includes('airport') ? 'Airport · Mumbai' : 'Travel route',
      }));

    return {
      locationLabel: campus ? (universityName ?? 'Campus') : 'Mumbai',
      pickupDefault: ownRequest?.pickup ?? (campus ? `${universityName ?? 'Campus'} Main Gate` : 'Search campus, station or address'),
      nearbyCount: others.length,
      activeGroup: group
        ? {
            name: group.name,
            schedule: `${formatWhen(group.date, group.departure)} · ${group.pickup} → ${group.destination}`,
            seatsLeft: group.seatsLeft,
            confirmedCount: group.confirmedCount,
            fareHint: 'Split the cab fare after booking',
          }
        : null,
      leavingSoon: others
        .slice()
        .sort((left, right) => `${left.date}${left.departure}`.localeCompare(`${right.date}${right.departure}`))
        .slice(0, 5)
        .map((request) => ({
          id: request.id,
          name: request.name,
          route: `${request.pickup} → ${request.destination}`,
          timeLabel: request.departure,
          matchPercent: 0,
        })),
      popularDestinations: popularFromRequests.length > 0 ? popularFromRequests : DEFAULT_DESTINATIONS,
    };
  },

  listRequests(
    userId: string,
    filters: { query?: string; destination?: string; community?: string; todayOnly?: boolean },
  ): DiscoveryRequest[] {
    const subject = subjectOf(userId);
    const query = filters.query?.trim().toLowerCase() ?? '';
    const destination = filters.destination?.trim().toLowerCase() ?? '';
    const today = new Date();
    const isoToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    return matchingStore
      .listRequests()
      .filter((request) => request.userId !== subject)
      .filter((request) => {
        const haystack = `${request.name} ${request.destination} ${request.pickup}`.toLowerCase();
        if (query && !haystack.includes(query)) return false;
        if (destination && !request.destination.toLowerCase().includes(destination)) return false;
        if (filters.community === 'university' && request.community !== 'university') return false;
        if (filters.todayOnly && request.date !== isoToday) return false;
        return true;
      })
      .map(toDiscoveryRequest);
  },

  listNotifications(userId: string): AppNotification[] {
    const subject = subjectOf(userId);
    const invitations = matchingStore.listInvitations().filter(
      (invitation) => invitation.fromUserId === subject || invitation.toUserId === subject,
    );
    const groups = groupService.listGroups(subject);
    const trips = tripService.listTrips(subject);
    const items: AppNotification[] = [];

    for (const invitation of invitations) {
      const received = invitation.toUserId === subject;
      const partnerId = received ? invitation.fromUserId : invitation.toUserId;
      const partner = matchingStore.requestForUser(partnerId);
      const timestamp = invitation.respondedAt ?? invitation.createdAt;
      items.push({
        id: `inv-${invitation.id}`,
        section: sectionFor(timestamp),
        title: received
          ? invitation.status === 'pending'
            ? 'Invitation received'
            : `Invitation ${invitation.status}`
          : `Invitation ${invitation.status}`,
        body: partner
          ? `${partner.name} is heading to ${partner.destination}.`
          : 'A travel invitation was updated.',
        timeLabel: relativeLabel(timestamp),
        isNew: invitation.status === 'pending' && received,
      });
    }

    for (const group of groups) {
      const timestamp = group.lastMessageAt ?? Date.now();
      items.push({
        id: `group-${group.id}`,
        section: sectionFor(timestamp),
        title: group.status === 'forming' ? 'Travel group forming' : 'Travel group update',
        body: `${group.name} · ${group.pickup} → ${group.destination}`,
        timeLabel: relativeLabel(timestamp),
        isNew: group.status === 'forming',
      });
    }

    for (const trip of trips) {
      items.push({
        id: `trip-${trip.groupId}`,
        section: trip.status === 'upcoming' || trip.status === 'ongoing' ? 'today' : 'earlier',
        title: trip.status === 'completed' ? 'Trip completed' : 'Trip update',
        body: `${trip.pickup} → ${trip.destination}`,
        timeLabel: trip.date || 'Recently',
        isNew: trip.status === 'upcoming',
      });
    }

    return items.sort((left, right) => Number(right.isNew) - Number(left.isNew));
  },
};
