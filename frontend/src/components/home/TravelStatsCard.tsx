import { HomePanel } from '@/components/home/HomePanel';

interface TravelStatsCardProps {
  completedRides: number;
  activeGroups: number;
  travelPartners: number;
  loading: boolean;
}

export function TravelStatsCard({ completedRides, activeGroups, travelPartners, loading }: TravelStatsCardProps) {
  const stats = [
    { label: 'Completed rides', value: completedRides },
    { label: 'Active groups', value: activeGroups },
    { label: 'Travel partners', value: travelPartners },
  ];

  return (
    <HomePanel title="Travel statistics" delayMs={40}>
      {loading ? (
        <p className="text-sm text-ink-muted">Loading statistics…</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-control bg-field px-2 py-3 text-center">
              <p className="text-xl font-bold text-primary">{stat.value}</p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      )}
    </HomePanel>
  );
}
