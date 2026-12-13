interface RecentDestinationsProps {
  destinations: string[];
  onSelect: (destination: string) => void;
}

export function RecentDestinations({ destinations, onSelect }: RecentDestinationsProps) {
  if (destinations.length === 0) return null;

  return (
    <section className="rise-in" style={{ animationDelay: '120ms' }}>
      <h2 className="mb-3 text-lg font-semibold">Recently visited</h2>
      <div className="flex flex-wrap gap-2">
        {destinations.map((destination) => (
          <button
            key={destination}
            type="button"
            onClick={() => onSelect(destination)}
            className="rounded-full bg-surface px-3 py-2 text-sm font-semibold text-ink shadow-sm transition hover:bg-primary-soft hover:text-primary"
          >
            {destination}
          </button>
        ))}
      </div>
    </section>
  );
}
