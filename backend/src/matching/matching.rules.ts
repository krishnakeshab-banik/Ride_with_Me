import type { BrowseFilters, PartnerCandidate, TravelRequestRecord } from './matching.types';

const GENERIC_TOKENS = new Set([
  'the',
  'and',
  'main',
  'gate',
  'campus',
  'station',
  'terminal',
  'mumbai',
  'near',
  'loop',
  'pickup',
  'stop',
  'road',
  'east',
  'west',
]);

const DESTINATION_ALIASES: Array<{ id: string; aliases: string[] }> = [
  { id: 'airport', aliases: ['csmia', 'csmia terminal 2', 'mumbai airport', 'airport'] },
  { id: 'dadar', aliases: ['dadar station', 'dadar'] },
  { id: 'campus-loop', aliases: ['campus loop'] },
];

const CAMPUS_PICKUPS = ['iit bombay', 'iitb', 'powai', 'hostel', 'main gate', 'campus gate'];

const normalise = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');

const tokens = (value: string) => normalise(value).split(' ').filter((token) => token.length > 2);

const distinctiveTokens = (value: string) => tokens(value).filter((token) => !GENERIC_TOKENS.has(token));

const canonicalDestination = (value: string): string => {
  const normalised = normalise(value);
  if (!normalised) return '';
  const alias = DESTINATION_ALIASES.find((group) =>
    group.aliases.some((item) => normalised === item || normalised.includes(item)),
  );
  return alias?.id ?? normalised;
};

export const destinationsCompatible = (left: string, right: string): boolean => {
  const leftCanonical = canonicalDestination(left);
  const rightCanonical = canonicalDestination(right);
  if (!leftCanonical || !rightCanonical) return false;
  if (leftCanonical === rightCanonical) return true;

  const a = normalise(left);
  const b = normalise(right);
  if (a === b) return true;
  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  if (shorter.length >= 5 && longer.includes(shorter) && !GENERIC_TOKENS.has(shorter)) return true;

  const rightTokens = new Set(distinctiveTokens(right));
  return distinctiveTokens(left).some((token) => rightTokens.has(token));
};

export const pickupsNearby = (left: string, right: string): boolean => {
  const a = normalise(left);
  const b = normalise(right);
  if (!a || !b) return false;
  if (a === b) return true;
  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  if (shorter.length >= 5 && longer.includes(shorter) && !GENERIC_TOKENS.has(shorter)) return true;

  const leftCampus = CAMPUS_PICKUPS.some((place) => a.includes(place));
  const rightCampus = CAMPUS_PICKUPS.some((place) => b.includes(place));
  if (leftCampus && rightCampus) return true;

  const rightTokens = new Set(distinctiveTokens(right));
  return distinctiveTokens(left).some((token) => rightTokens.has(token));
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

export const departureInWindow = (departure: string, window: string): boolean => {
  const minutes = minutesFromMidnight(departure);
  if (minutes === null) return false;
  if (window === 'morning') return minutes >= 5 * 60 && minutes < 12 * 60;
  if (window === 'afternoon') return minutes >= 12 * 60 && minutes < 17 * 60;
  if (window === 'evening') return minutes >= 17 * 60 && minutes < 21 * 60;
  if (window === 'night') return minutes >= 21 * 60 || minutes < 5 * 60;
  return true;
};

export const communitiesCompatible = (requester: TravelRequestRecord, candidate: TravelRequestRecord): boolean => {
  if (requester.community !== candidate.community) return false;
  if (requester.community === 'general') return true;
  if (requester.universityName && candidate.universityName) {
    return requester.universityName === candidate.universityName;
  }
  return true;
};

export const flexibilityWindow = (requester: TravelRequestRecord, candidate: TravelRequestRecord): number =>
  Math.max(requester.flexibilityMinutes, candidate.flexibilityMinutes, 15);

export const scoreMatch = (requester: TravelRequestRecord, candidate: TravelRequestRecord): number => {
  let score = 0;
  score += canonicalDestination(requester.destination) === canonicalDestination(candidate.destination) ? 40 : 22;
  const requesterMinutes = minutesFromMidnight(requester.departure) ?? 0;
  const candidateMinutes = minutesFromMidnight(candidate.departure) ?? 0;
  const gap = Math.abs(requesterMinutes - candidateMinutes);
  score += gap <= 15 ? 30 : gap <= 30 ? 20 : gap <= 45 ? 12 : 6;
  score += pickupsNearby(requester.pickup, candidate.pickup) ? 18 : 0;
  score += communitiesCompatible(requester, candidate) ? 7 : 0;
  score += candidate.seats > 0 ? 5 : 0;
  return Math.min(score, 99);
};

export const isEligible = (
  requester: TravelRequestRecord,
  candidate: TravelRequestRecord,
  windowMinutes = flexibilityWindow(requester, candidate),
): boolean => {
  if (requester.userId === candidate.userId) return false;
  if (requester.date !== candidate.date) return false;
  if (!destinationsCompatible(requester.destination, candidate.destination)) return false;
  if (!pickupsNearby(requester.pickup, candidate.pickup)) return false;
  if (!departureCompatible(requester.departure, candidate.departure, windowMinutes)) return false;
  if (candidate.seats < 1) return false;
  return communitiesCompatible(requester, candidate);
};

export const toCandidate = (requester: TravelRequestRecord | null, candidate: TravelRequestRecord): PartnerCandidate => ({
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
    requester && canonicalDestination(requester.destination) === canonicalDestination(candidate.destination)
      ? 'same_route'
      : 'similar_route',
  matchPercent: requester ? scoreMatch(requester, candidate) : 0,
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
    if (!candidate.shared) return false;
    if (filters.destination && !destinationsCompatible(filters.destination, candidate.destination)) return false;
    if (filters.date && candidate.date !== filters.date) return false;
    if (filters.departure && !departureCompatible(filters.departure, candidate.departure, 60)) return false;
    if (filters.departureWindow && !departureInWindow(candidate.departure, filters.departureWindow)) return false;
    if (filters.pickup && !pickupsNearby(filters.pickup, candidate.pickup)) return false;
    if (filters.pickupDistance && requester?.pickup && !pickupsNearby(requester.pickup, candidate.pickup)) return false;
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
    return true;
  });

  const cards = matched.map((candidate) => toCandidate(requester, candidate));

  if (filters.sort === 'departure') return cards.sort((left, right) => left.departure.localeCompare(right.departure));
  if (filters.sort === 'seats') return cards.sort((left, right) => right.seatsAvailable - left.seatsAvailable);
  return cards.sort((left, right) => right.matchPercent - left.matchPercent);
};
