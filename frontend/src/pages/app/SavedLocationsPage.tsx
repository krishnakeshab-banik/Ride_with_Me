import { Check, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RouteMap } from '@/components/illustrations/RouteMap';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { findUniversity, UNIVERSITIES } from '@/constants/universities';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { profileService } from '@/services/profileService';
import type { SavedPlace } from '@/types/onboarding';
import { cn } from '@/utils/cn';

const baseSuggestions = (universityName: string | null): SavedPlace[] => {
  const university = UNIVERSITIES.find((item) => item.shortName === universityName) ?? findUniversity('iit-bombay');
  return [
    {
      id: 'campus-gate',
      name: 'Campus gate',
      address: university?.defaultPlace.name ?? 'Campus main gate',
    },
    { id: 'hostel', name: 'Hostel', address: university ? `Hostel pickup, ${university.shortName}` : 'Campus hostel' },
    { id: 'airport', name: 'Airport', address: 'CSMIA Terminal 2' },
  ];
};

export default function SavedLocationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [initial] = useState<SavedPlace[]>(() => (user ? profileService.getSettings(user.id).locations : []));
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<SavedPlace[]>(initial);
  const [note, setNote] = useState<string>();

  const suggestions = useMemo(() => {
    const extras = initial.filter((place) => !baseSuggestions(user?.universityName ?? null).some((item) => item.id === place.id));
    return [...baseSuggestions(user?.universityName ?? null), ...extras];
  }, [initial, user?.universityName]);

  const visible = suggestions.filter((place) =>
    `${place.name} ${place.address}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  if (!user) return null;

  const toggle = (place: SavedPlace) => {
    setSelected((current) =>
      current.some((item) => item.id === place.id) ? current.filter((item) => item.id !== place.id) : [...current, place],
    );
  };

  const addSearch = () => {
    const name = query.trim();
    if (!name) {
      setNote('Enter a place name, or choose one from the list.');
      return;
    }
    const place = { id: `custom-${name.toLowerCase().replace(/\s+/g, '-')}`, name, address: 'Saved from your search' };
    setSelected((current) => (current.some((item) => item.id === place.id) ? current : [...current, place]));
    setNote('Maps are not connected yet, so this place was saved from the name you entered.');
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <ProfileHeader
        title="Saved Locations"
        subtitle="Add familiar pickup and drop-off points."
        backTo={paths.appProfile}
      />
      <section className="overflow-hidden rounded-card bg-surface shadow-sm">
        <RouteMap className="h-44 w-full" />
        <div className="flex flex-col gap-3 p-5">
          {visible.map((place) => {
            const active = selected.some((item) => item.id === place.id);
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => toggle(place)}
                className={cn(
                  'flex items-center gap-3 rounded-control border px-4 py-3 text-left',
                  active ? 'border-primary bg-primary-soft' : 'border-line bg-surface',
                )}
              >
                <span className="flex size-10 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <MapPin className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{place.name}</span>
                  <span className="block text-sm text-ink-muted">{place.address}</span>
                </span>
                {active && <Check className="size-5 text-primary" aria-hidden />}
              </button>
            );
          })}
          {selected
            .filter((place) => !visible.some((item) => item.id === place.id))
            .map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => toggle(place)}
                className="flex items-center gap-3 rounded-control border border-primary bg-primary-soft px-4 py-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{place.name}</span>
                  <span className="block text-sm text-ink-muted">{place.address}</span>
                </span>
                <Check className="size-5 text-primary" aria-hidden />
              </button>
            ))}
        </div>
      </section>
      <TextField
        label="Search for a place"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        leadingIcon={Search}
        placeholder="Place name or address"
      />
      <Button variant="secondary" onClick={addSearch}>
        Add this place
      </Button>
      {note && (
        <p role="status" className="text-sm text-ink-muted">
          {note}
        </p>
      )}
      <Button
        onClick={() => {
          profileService.saveSettings(user.id, { ...profileService.getSettings(user.id), locations: selected });
          navigate(paths.appProfile);
        }}
      >
        Save location
      </Button>
    </div>
  );
}
