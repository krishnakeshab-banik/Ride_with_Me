import { Check, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPreview } from '@/components/illustrations/MapPreview';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { ChipGroup } from '@/components/ui/ChipGroup';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS, PLACE_FILTERS, type PlaceFilter } from '@/constants/onboarding';
import { findUniversity } from '@/constants/universities';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { SavedPlace } from '@/types/onboarding';
import { cn } from '@/utils/cn';

const SUGGESTIONS: readonly (SavedPlace & { filter: PlaceFilter })[] = [
  { id: 'hostel', name: 'North Hostel Gate', address: 'On-campus pickup point', filter: 'Hostel' },
  { id: 'gate', name: 'Main Gate', address: 'Primary campus entrance', filter: 'Main gate' },
  { id: 'metro', name: 'Nearest Metro Station', address: 'Station pickup bay', filter: 'Metro' },
  { id: 'rail', name: 'City Railway Station', address: 'Platform-side pickup', filter: 'Railway station' },
  { id: 'airport', name: 'City Airport Terminal', address: 'Arrivals pickup zone', filter: 'Airport' },
  { id: 'campus', name: 'Campus Bus Stop', address: 'Inside the campus loop', filter: 'Campus' },
];

export default function LocationPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const university = findUniversity(draft.study.universityId);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PlaceFilter>('Main gate');
  const [mapNote, setMapNote] = useState<string>();

  const places = useMemo(() => {
    const campusDefault = university
      ? [
          {
            id: 'campus-default',
            name: university.defaultPlace.name,
            address: university.defaultPlace.address,
            filter: 'Main gate' as const,
          },
        ]
      : [];
    return [...campusDefault, ...SUGGESTIONS].filter((place) => {
      const matchesFilter = place.filter === filter;
      const matchesQuery = `${place.name} ${place.address}`.toLowerCase().includes(query.trim().toLowerCase());
      return matchesFilter && (!query.trim() || matchesQuery);
    });
  }, [filter, query, university]);

  const selected = draft.savedPlace;

  return (
    <StepScreen
      onBack={() => navigate(paths.signupPreferences)}
      progress={{ current: 12, total: ONBOARDING_STEPS }}
      eyebrow="Optional · guide pickups"
      title="Where do you usually travel from?"
      description="Save a place to fill in pickup details faster next time."
      footer={
        <>
          <Button withArrow onClick={() => navigate(paths.signupNotifications)}>
            Save and Continue
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.signupNotifications)}>
            Skip for now
          </Button>
        </>
      }
    >
      <TextField
        label="Search a place"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={Search}
        placeholder="Campus gate or address"
      />
      <div className="overflow-hidden rounded-card">
        <MapPreview className="h-40 w-full sm:h-48" />
      </div>
      <button
        type="button"
        className="flex items-center gap-3 rounded-control border border-line bg-surface px-4 py-3 text-left transition hover:border-primary-line"
        onClick={() => setMapNote('Map picking will use the places service when it is connected. Choose a listed place for now.')}
      >
        <span className="flex size-10 items-center justify-center rounded-control bg-primary-soft text-primary">
          <MapPin className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block font-semibold">Choose on map</span>
          <span className="block text-sm text-ink-muted">Drop a pin on your preferred pickup point</span>
        </span>
      </button>
      {mapNote && (
        <p role="status" className="text-sm text-ink-muted">
          {mapNote}
        </p>
      )}
      <ChipGroup
        label="Pickup filters"
        options={PLACE_FILTERS.map((value) => ({ value, label: value }))}
        selected={[filter]}
        onToggle={(value) => setFilter(value)}
      />
      <div className="flex flex-col gap-3">
        {places.map((place) => {
          const isSelected = selected?.id === place.id;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => updateDraft({ savedPlace: place })}
              className={cn(
                'flex items-center gap-3 rounded-control border px-4 py-3 text-left transition duration-150',
                isSelected ? 'border-primary bg-primary-soft' : 'border-line bg-surface hover:border-primary-line',
              )}
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{place.name}</span>
                <span className="block text-sm text-ink-muted">{place.address}</span>
              </span>
              {isSelected && (
                <span className="flex size-6 items-center justify-center rounded-full bg-primary text-white">
                  <Check className="size-4" aria-hidden />
                </span>
              )}
            </button>
          );
        })}
        {places.length === 0 && <p className="text-sm text-ink-muted">No places match that search.</p>}
      </div>
    </StepScreen>
  );
}
