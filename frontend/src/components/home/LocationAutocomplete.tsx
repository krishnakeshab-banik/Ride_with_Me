import { MapPin, Navigation } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { filterPlaces, type PlaceSuggestion } from '@/utils/homePlaces';
import { cn } from '@/utils/cn';

interface LocationAutocompleteProps {
  label: string;
  value: string;
  placeholder: string;
  suggestions: PlaceSuggestion[];
  onChange: (value: string) => void;
  inputId?: string;
  kind?: 'pickup' | 'destination';
}

export function LocationAutocomplete({
  label,
  value,
  placeholder,
  suggestions,
  onChange,
  inputId,
  kind = 'pickup',
}: LocationAutocompleteProps) {
  const Icon = kind === 'destination' ? Navigation : MapPin;
  const generatedId = useId();
  const id = inputId ?? generatedId;
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const matches = useMemo(() => filterPlaces(suggestions, value), [suggestions, value]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, []);

  return (
    <div ref={rootRef} className="relative min-w-0">
      <label htmlFor={id} className="flex min-h-14 items-center gap-2.5 rounded-control bg-field px-3 py-2 transition focus-within:bg-primary-soft/50">
        <Icon className="size-4 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-medium text-ink-muted">{label}</span>
          <input
            id={id}
            value={value}
            title={value}
            autoComplete="off"
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              onChange(event.target.value);
              setOpen(true);
            }}
            className="w-full bg-transparent text-sm font-medium leading-5 outline-none placeholder:text-ink-muted"
          />
        </span>
      </label>
      {open && matches.length > 0 ? (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+0.35rem)] z-40 max-h-56 overflow-auto rounded-control border border-line bg-surface shadow-lg"
        >
          {matches.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                role="option"
                aria-selected={place.name === value}
                className={cn(
                  'flex w-full flex-col px-3 py-2.5 text-left transition hover:bg-primary-soft',
                  place.name === value && 'bg-primary-soft',
                )}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onChange(place.name);
                  setOpen(false);
                }}
              >
                <span className="text-sm font-semibold">{place.name}</span>
                <span className="text-xs text-ink-muted">{place.detail}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
