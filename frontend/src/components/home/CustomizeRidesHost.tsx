import { Check, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { OptionList } from '@/components/ui/OptionList';
import { TextField } from '@/components/ui/TextField';
import { findUniversity, searchUniversities } from '@/constants/universities';
import { useAuth } from '@/context/AuthContext';
import { profileService } from '@/services/profileService';
import { recentDestinationStore } from '@/services/recentDestinationStore';
import type { SavedPlace } from '@/types/onboarding';
import { cn } from '@/utils/cn';
import { CollegeMark, HomeMark, JourneyMark, placeMark } from './CustomizeIcons';

const PLACE_CHOICES: SavedPlace[] = [
  { id: 'airport', name: 'Airport', address: 'CSMIA Terminal 2' },
  { id: 'station', name: 'Railway station', address: 'Dadar Station' },
  { id: 'campus', name: 'Campus gate', address: 'Main campus entrance' },
  { id: 'metro', name: 'Metro station', address: 'Nearest metro pickup' },
  { id: 'mall', name: 'City centre', address: 'Popular shopping and meetup area' },
];

const defaultHome = (existing: SavedPlace | null): SavedPlace =>
  existing ?? { id: 'home', name: 'Home', address: 'Your home address' };

const compactButton = 'h-10 text-sm';
const compactField = '!h-11 !text-sm';

export function CustomizeRidesHost() {
  const { user } = useAuth();
  const settings = user ? profileService.getSettings(user.id) : null;
  const [open, setOpen] = useState(() => Boolean(user && settings && !settings.customizeComplete));
  const [step, setStep] = useState<'intro' | 'college' | 'places'>('intro');
  const [query, setQuery] = useState('');
  const [universityId, setUniversityId] = useState('');
  const [homeAddress, setHomeAddress] = useState(settings?.homePlace?.address ?? '');
  const [home, setHome] = useState<SavedPlace>(() => defaultHome(settings?.homePlace ?? settings?.locations[0] ?? null));
  const [selected, setSelected] = useState<SavedPlace[]>(() => [defaultHome(settings?.homePlace ?? settings?.locations[0] ?? null)]);
  const universities = useMemo(() => searchUniversities(query), [query]);
  const selectedUniversity = findUniversity(universityId);

  if (!user || !open) return null;

  const finish = (complete: boolean) => {
    const current = profileService.getSettings(user.id);
    profileService.saveSettings(user.id, {
      ...current,
      locations: selected.slice(0, 5),
      homePlace: home,
      customizeComplete: complete,
    });
    selected.slice(0, 5).forEach((place) => recentDestinationStore.remember(user.id, place.name));
    setOpen(false);
  };

  const togglePlace = (place: SavedPlace) => {
    setSelected((current) => {
      const exists = current.some((item) => item.id === place.id);
      if (exists) return current.filter((item) => item.id !== place.id);
      if (current.length >= 5) return current;
      return [...current, place];
    });
  };

  return (
    <div className="fixed inset-0 z-[71] flex items-end justify-center bg-ink/45 p-3 sm:items-center sm:p-4">
      <div className="pop-in flex max-h-[min(88dvh,36rem)] w-full max-w-[23.75rem] flex-col overflow-hidden rounded-[1.15rem] border border-line bg-surface shadow-lg">
        <div className="flex items-start justify-between gap-3 px-4 pt-4">
          <div className="min-w-0">
            {step === 'intro' ? <JourneyMark className="size-9" /> : step === 'college' ? <CollegeMark className="size-9" /> : placeMark('home')({ className: 'size-9' })}
            <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-widest text-primary">
              {step === 'intro' ? 'First ride setup' : step === 'college' ? 'College' : 'Top places'}
            </p>
            <h2 className="mt-1 text-lg font-semibold leading-6 text-ink">
              {step === 'intro' ? 'Share more about you' : step === 'college' ? 'Where do you study?' : 'Pin the places you visit'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close customisation"
            className="flex size-7 items-center justify-center rounded-full text-ink-muted hover:bg-field"
            onClick={() => finish(true)}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {step === 'intro' ? (
            <>
              <p className="text-sm leading-6 text-ink-muted">
                A few details help customise your rides. You can skip anything and come back later.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                {[
                  { icon: CollegeMark, title: 'College', body: 'Where you study, if you want campus matching later.' },
                  { icon: HomeMark, title: 'Home', body: 'Your home address is selected by default.' },
                  { icon: placeMark('station'), title: 'Usual places', body: 'Pin up to five places you travel from or to.' },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-2.5 rounded-control border border-line/80 bg-canvas px-2.5 py-2">
                      <Icon className="size-8" />
                      <span>
                        <span className="block text-sm font-semibold">{item.title}</span>
                        <span className="block text-xs leading-5 text-ink-muted">{item.body}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          ) : null}

          {step === 'college' ? (
            <>
              <p className="text-sm leading-6 text-ink-muted">
                This helps campus matching later. Student verification stays optional on the dashboard.
              </p>
              <div className="mt-3 flex flex-col gap-2.5">
                <TextField
                  label="Search universities"
                  hideLabel
                  className={compactField}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search recognised universities"
                />
                <OptionList
                  compact
                  label="University"
                  value={universityId || null}
                  onChange={setUniversityId}
                  options={universities.map((university) => ({
                    value: university.id,
                    label: university.shortName,
                    description: university.city,
                    leading: (
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-control bg-primary-soft text-[10px] font-semibold text-primary">
                        {university.mark}
                      </span>
                    ),
                  }))}
                />
              </div>
            </>
          ) : null}

          {step === 'places' ? (
            <>
              <p className="text-sm leading-6 text-ink-muted">
                Home is selected by default. Add up to five places you usually travel from or to.
              </p>
              <div className="mt-3 flex flex-col gap-2">
                <TextField
                  label="Home address"
                  className={compactField}
                  value={homeAddress}
                  onChange={(event) => {
                    const address = event.target.value;
                    setHomeAddress(address);
                    const nextHome = { id: 'home', name: 'Home', address: address.trim() || 'Your home address' };
                    setHome(nextHome);
                    setSelected((current) => [nextHome, ...current.filter((item) => item.id !== 'home')].slice(0, 5));
                  }}
                  placeholder="House, street or neighbourhood"
                />
                {[home, ...PLACE_CHOICES].map((place) => {
                  const active = selected.some((item) => item.id === place.id);
                  const Icon = placeMark(place.id);
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => togglePlace(place)}
                      className={cn(
                        'flex items-center gap-2.5 rounded-control border px-2.5 py-2 text-left',
                        active ? 'border-primary bg-primary-soft' : 'border-line bg-surface',
                      )}
                    >
                      <Icon className="size-8" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold">{place.name}</span>
                        <span className="block text-xs text-ink-muted">{place.address}</span>
                      </span>
                      {active ? <Check className="size-4 text-primary" aria-hidden /> : null}
                    </button>
                  );
                })}
                <p className="text-xs text-ink-muted">{selected.length} of 5 places selected</p>
              </div>
            </>
          ) : null}
        </div>

        <div className="flex flex-col gap-2 border-t border-line px-4 py-3">
          {step === 'intro' ? (
            <>
              <Button className={compactButton} onClick={() => setStep('college')}>
                Customise my rides
              </Button>
              <Button className={compactButton} variant="secondary" onClick={() => finish(true)}>
                Skip for now
              </Button>
            </>
          ) : null}
          {step === 'college' ? (
            <>
              <Button
                className={compactButton}
                onClick={() => {
                  if (selectedUniversity) {
                    recentDestinationStore.remember(user.id, selectedUniversity.defaultPlace.name);
                  }
                  setStep('places');
                }}
              >
                {selectedUniversity ? `Continue with ${selectedUniversity.shortName}` : 'Continue'}
              </Button>
              <Button className={compactButton} variant="secondary" onClick={() => setStep('places')}>
                Skip college for now
              </Button>
            </>
          ) : null}
          {step === 'places' ? (
            <>
              <Button className={compactButton} onClick={() => finish(true)}>
                Save places
              </Button>
              <Button className={compactButton} variant="secondary" onClick={() => finish(true)}>
                Skip for now
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
