interface RecentDestinationsProps {
  destinations: string[];
  onSelect: (destination: string) => void;
}

export function RecentDestinations({ destinations, onSelect }: RecentDestinationsProps) {
  const visible = destinations.slice(0, 4);
  if (visible.length === 0) return null;

  return (
    <section className="rise-in" style={{ animationDelay: '120ms' }}>
      <h2 className="mb-1.5 text-sm font-semibold">Recently visited</h2>
      <div className="flex flex-wrap gap-1.5">
        {visible.map((destination) => (
          <button
            key={destination}
            type="button"
            onClick={() => onSelect(destination)}
            className="rounded-full border border-line bg-surface px-3 py-1 text-sm font-medium text-ink transition hover:border-primary-line hover:bg-primary-soft hover:text-primary"
          >
            {destination}
          </button>
        ))}
      </div>
    </section>
  );
}
