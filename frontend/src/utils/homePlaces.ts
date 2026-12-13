import { findUniversity, UNIVERSITIES } from '@/constants/universities';
import type { PopularDestination } from '@/types/discovery';
import type { SavedPlace } from '@/types/onboarding';
import type { SessionUser } from '@/types/onboarding';

export interface PlaceSuggestion {
  id: string;
  name: string;
  detail: string;
  kind: 'pickup' | 'destination';
}

const campusPickups = (universityName: string | null): PlaceSuggestion[] => {
  const university = UNIVERSITIES.find((item) => item.shortName === universityName) ?? findUniversity('iit-bombay');
  const campus = university?.shortName ?? 'Campus';
  return [
    { id: 'main-gate', name: university?.defaultPlace.name ?? `${campus} Main Gate`, detail: university?.city ?? 'Campus pickup', kind: 'pickup' },
    { id: 'hostel-10', name: 'Hostel 10', detail: `${campus} hostel pickup`, kind: 'pickup' },
    { id: 'campus-gate', name: 'Campus Gate', detail: `${campus} gate`, kind: 'pickup' },
    { id: 'powai-plaza', name: 'Powai Plaza', detail: 'Nearby campus pickup', kind: 'pickup' },
  ];
};

const defaultDestinations: PlaceSuggestion[] = [
  { id: 'airport', name: 'CSMIA Terminal 2', detail: 'Airport · Mumbai', kind: 'destination' },
  { id: 'dadar', name: 'Dadar Station', detail: 'Railway station · Mumbai', kind: 'destination' },
  { id: 'bandra', name: 'Bandra Terminus', detail: 'Railway station · Mumbai', kind: 'destination' },
  { id: 'campus-loop', name: 'Campus loop', detail: 'Campus rides', kind: 'destination' },
];

export const pickupSuggestions = (user: SessionUser, saved: SavedPlace[], pickupDefault?: string): PlaceSuggestion[] => {
  const fromSaved = saved.map((place) => ({
    id: place.id,
    name: place.address || place.name,
    detail: place.name,
    kind: 'pickup' as const,
  }));
  const defaults = user.community === 'university' ? campusPickups(user.universityName) : campusPickups(null);
  const extra = pickupDefault
    ? [{ id: 'default-pickup', name: pickupDefault, detail: 'Saved pickup', kind: 'pickup' as const }]
    : [];
  const seen = new Set<string>();
  return [...extra, ...fromSaved, ...defaults].filter((place) => {
    const key = place.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const destinationSuggestions = (
  popular: PopularDestination[],
  recent: string[],
  partnerDestinations: string[],
): PlaceSuggestion[] => {
  const fromPopular = popular.map((place) => ({
    id: place.id,
    name: place.name,
    detail: place.detail,
    kind: 'destination' as const,
  }));
  const fromRecent = recent.map((name) => ({
    id: `recent-${name}`,
    name,
    detail: 'Recently used',
    kind: 'destination' as const,
  }));
  const fromPartners = partnerDestinations.map((name) => ({
    id: `partner-${name}`,
    name,
    detail: 'Open journey',
    kind: 'destination' as const,
  }));
  const seen = new Set<string>();
  return [...fromRecent, ...fromPopular, ...fromPartners, ...defaultDestinations].filter((place) => {
    const key = place.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const filterPlaces = (places: PlaceSuggestion[], query: string): PlaceSuggestion[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return places.slice(0, 6);
  return places.filter((place) => `${place.name} ${place.detail}`.toLowerCase().includes(needle)).slice(0, 6);
};
