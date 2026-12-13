import type { BrowseFilters, PartnerCandidate, TravelRequestRecord } from './matching.types';

const normalise = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');

const tokens = (value: string) => normalise(value).split(' ').filter((token) => token.length > 2);

export const destinationsCompatible = (left: string, right: string): boolean => {
  const a = normalise(left);
  const b = normalise(right);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const rightTokens = new Set(tokens(right));
  return tokens(left).some((token) => rightTokens.has(token));
};

export const pickupsNearby = (left: string, right: string): boolean => {
  const a = normalise(left);
  const b = normalise(right);
  if (!a || !b) return false;
  if (a === b || a.includes(b) || b.includes(a)) return true;
  const rightTokens = new Set(tokens(right));
  return tokens(left).some((token) => rightTokens.has(token));
};

export const minutesFromMidnight = (time: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

export const departureCompatible = (left: string, right: string, windowMinutes: number): boolean => {
  const a = minutesFromMidnight(left);
  const b = minutesFromMidnight(right);
  if (a === null || b === null) return false;
  return Math.abs(a - b) <= windowMinutes;
};

export const communitiesCompatible = (requester: TravelRequestRecord, candidate: TravelRequestRecord): boolean => {
  if (requester.community === 'general' || candidate.community === 'general') return true;
  return Boolean(requester.universityName && requester.universityName === candidate.universityName);
};

export const scoreMatch = (requester: TravelRequestRecord, candidate: TravelRequestRecord): number => {
  let score = 0;
  score += normalise(requester.destination) === normalise(candidate.destination) ? 40 : 25;
  const requesterMinutes = minutesFromMidnight(requester.departure) ?? 0;
  const candidateMinutes = minutesFromMidnight(candidate.departure) ?? 0;
  const gap = Math.abs(requesterMinutes - candidateMinutes);
  score += gap <= 15 ? 30 : gap <= 30 ? 20 : 10;
  score += pickupsNearby(requester.pickup, candidate.pickup) ? 20 : 8;
  score += candidate.seats > 0 ? 10 : 0;
  return Math.min(score, 99);
};

export const isEligible = (
  requester: TravelRequestRecord,
  candidate: TravelRequestRecord,
  windowMinutes = Math.max(requester.flexibilityMinutes, 30),
): boolean => {
  if (requester.userId === candidate.userId) return false;
  if (requester.date !== candidate.date) return false;
  if (!destinationsCompatible(requester.destination, candidate.destination)) return false;
  if (!pickupsNearby(requester.pickup, candidate.pickup)) return false;
  if (!departureCompatible(requester.departure, candidate.departure, windowMinutes)) return false;
  if (candidate.seats < 1) return false;
  return communitiesCompatible(requester, candidate);
};

export const toCandidate = (requester: TravelRequestRecord, candidate: TravelRequestRecord): PartnerCandidate => ({
  requestId: candidate.id,
  userId: candidate.userId,
  name: candidate.name,
  photoDataUrl: candidate.photoDataUrl,
  community: candidate.community,
  universityName: candidate.universityName,
  universityVerified: candidate.community === 'university' && candidate.emailVerified,
  pickup: candidate.pickup,
  destination: candidate.destination,
  date: candidate.date,
  departure: candidate.departure,
  pickupDistanceKm: null,
  routeCompatibility:
    normalise(requester.destination) === normalise(candidate.destination) ? 'same_route' : 'similar_route',
  matchPercent: scoreMatch(requester, candidate),
  seatsAvailable: candidate.seats,
});

export const findCompatiblePartners = (
  requester: TravelRequestRecord,
  requests: TravelRequestRecord[],
): PartnerCandidate[] =>
  requests
    .filter((candidate) => isEligible(requester, candidate))
    .map((candidate) => toCandidate(requester, candidate))
    .sort((left, right) => right.matchPercent - left.matchPercent);

export const browsePartners = (
  requester: TravelRequestRecord | null,
  requests: TravelRequestRecord[],
  filters: BrowseFilters,
  viewerId: string,
): PartnerCandidate[] => {
  const query = filters.query?.trim().toLowerCase() ?? '';
  const matched = requests.filter((candidate) => {
    if (candidate.userId === viewerId) return false;
    if (filters.destination && !destinationsCompatible(filters.destination, candidate.destination)) return false;
    if (filters.date && candidate.date !== filters.date) return false;
    if (filters.departure && !departureCompatible(filters.departure, candidate.departure, 60)) return false;
    if (filters.pickup && !pickupsNearby(filters.pickup, candidate.pickup)) return false;
    if (filters.community === 'university' && candidate.community !== 'university') return false;
    if (filters.community === 'general' && candidate.community !== 'general') return false;
    if (filters.community === 'verified' && !(candidate.community === 'university' && candidate.emailVerified)) {
      return false;
    }
    if (filters.seats && candidate.seats < filters.seats) return false;
    if (filters.transport && candidate.transport && candidate.transport !== filters.transport) return false;
    if (query) {
      const haystack = `${candidate.name} ${candidate.destination} ${candidate.pickup} ${candidate.universityName ?? ''}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    if (requester && !isEligible(requester, candidate, 90)) return false;
    return true;
  });

  const cards = matched.map((candidate) =>
    requester
      ? toCandidate(requester, candidate)
      : {
          requestId: candidate.id,
          userId: candidate.userId,
          name: candidate.name,
          photoDataUrl: candidate.photoDataUrl,
          community: candidate.community,
          universityName: candidate.universityName,
          universityVerified: candidate.community === 'university' && candidate.emailVerified,
          pickup: candidate.pickup,
          destination: candidate.destination,
          date: candidate.date,
          departure: candidate.departure,
          pickupDistanceKm: null,
          routeCompatibility: 'similar_route' as const,
          matchPercent: 0,
          seatsAvailable: candidate.seats,
        },
  );

  if (filters.sort === 'departure') return cards.sort((left, right) => left.departure.localeCompare(right.departure));
  if (filters.sort === 'seats') return cards.sort((left, right) => right.seatsAvailable - left.seatsAvailable);
  return cards.sort((left, right) => right.matchPercent - left.matchPercent);
};
