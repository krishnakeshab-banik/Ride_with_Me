import { MapPin } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { filterPlaces, type PlaceSuggestion } from '@/utils/homePlaces';
import { cn } from '@/utils/cn';

interface LocationAutocompleteProps {
  label: string;
  value: string;
  placeholder: string;
  suggestions: PlaceSuggestion[];
  onChange: (value: string) => void;
}

export function LocationAutocomplete({
  label,
  value,
  placeholder,
  suggestions,
  onChange,
}: LocationAutocompleteProps) {
  const id = useId();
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
    <div ref={rootRef} className="relative">
      <label htmlFor={id} className="flex items-center gap-2.5 rounded-control bg-field px-3 py-2 transition focus-within:bg-primary-soft/50">
        <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{label}</span>
          <input
            id={id}
            value={value}
            autoComplete="off"
            placeholder={placeholder}
            onFocus={() => setOpen(true)}
            onChange={(event) => {
              onChange(event.target.value);
              setOpen(true);
            }}
            className="w-full bg-transparent text-sm font-medium outline-none placeholder:text-ink-muted"
          />
        </span>
      </label>
      {open && matches.length > 0 ? (
        <ul
          role="listbox"
          className="absolute inset-x-0 top-[calc(100%+0.35rem)] z-20 overflow-hidden rounded-control bg-surface shadow-sm"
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
