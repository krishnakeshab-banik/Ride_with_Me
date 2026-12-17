import { Check, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPreview } from '@/components/illustrations/MapPreview';
import { StepScreen } from '@/components/layout/StepScreen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { ONBOARDING_STEPS } from '@/constants/onboarding';
import { findUniversity } from '@/constants/universities';
import { useOnboarding } from '@/context/OnboardingContext';
import { paths } from '@/routes/paths';
import type { SavedPlace } from '@/types/onboarding';
import { cn } from '@/utils/cn';

const DESTINATIONS: SavedPlace[] = [
  { id: 'airport', name: 'Airport', address: 'CSMIA Terminal 2' },
  { id: 'station', name: 'Railway station', address: 'Dadar Station' },
  { id: 'metro', name: 'Metro station', address: 'Nearest metro interchange' },
  { id: 'campus', name: 'Campus', address: 'Main campus gate' },
  { id: 'city', name: 'City centre', address: 'Popular meetup area' },
];

export default function LocationPage() {
  const navigate = useNavigate();
  const { draft, updateDraft } = useOnboarding();
  const university = findUniversity(draft.study.universityId);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(draft.usualDestination);

  const places = useMemo(() => {
    const campusPlace = university
      ? [{ id: 'campus-default', name: university.shortName, address: university.defaultPlace.name }]
      : [];
    return [...campusPlace, ...DESTINATIONS].filter((place) =>
      `${place.name} ${place.address}`.toLowerCase().includes(query.trim().toLowerCase()),
    );
  }, [query, university]);

  const saveAndContinue = () => {
    updateDraft({ usualDestination: selected.trim() });
    navigate(paths.signupNotifications);
  };

  return (
    <StepScreen
      onBack={() => navigate(paths.signupPreferences)}
      progress={{ current: 11, total: ONBOARDING_STEPS }}
      icon={MapPin}
      eyebrow="Your journey"
      title="Where do you usually travel?"
      description="This helps us personalise pickups, destinations and partner suggestions."
      footer={
        <>
          <Button withArrow onClick={saveAndContinue} disabled={!selected.trim()}>
            Continue
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.signupNotifications)}>
            Skip for now
          </Button>
        </>
      }
    >
      <TextField
        label="Usual destination"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={Search}
        placeholder="Station, airport, campus or address"
      />
      <div className="overflow-hidden rounded-card">
        <MapPreview className="h-40 w-full sm:h-48" />
      </div>
      <div className="flex flex-col gap-3">
        {places.map((place) => {
          const isSelected = selected === place.name || selected === place.address;
          return (
            <button
              key={place.id}
              type="button"
              onClick={() => setSelected(place.address || place.name)}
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
        {query.trim() && places.length === 0 ? (
          <Button
            variant="secondary"
            onClick={() => setSelected(query.trim())}
          >
            Use “{query.trim()}”
          </Button>
        ) : null}
      </div>
    </StepScreen>
  );
}
