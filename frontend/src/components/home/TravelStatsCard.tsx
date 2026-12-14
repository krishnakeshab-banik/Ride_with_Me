import { HomePanel } from '@/components/home/HomePanel';
import { SkeletonGroup } from '@/components/ui/Skeleton';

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
        <div role="status" aria-label="Loading statistics…">
          <SkeletonGroup kind="stats" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-control bg-field px-2 py-2 text-center">
              <p className="text-lg font-bold text-primary">{stat.value}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      )}
    </HomePanel>
  );
}
