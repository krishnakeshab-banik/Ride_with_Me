import { Link } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { SkeletonGroup } from '@/components/ui/Skeleton';
import { paths } from '@/routes/paths';

interface TravelStatsCardProps {
  completedRides: number;
  activeGroups: number;
  travelPartners: number;
  loading: boolean;
}

export function TravelStatsCard({ completedRides, activeGroups, travelPartners, loading }: TravelStatsCardProps) {
  const stats = [
    { label: 'Completed rides', value: completedRides, to: paths.appTrips },
    { label: 'Active groups', value: activeGroups, to: paths.appTrips },
    { label: 'Travel partners', value: travelPartners, to: paths.appPartners },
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
            <Link
              key={stat.label}
              to={stat.to}
              className="rounded-control bg-field px-2 py-2.5 text-center transition hover:bg-primary-soft"
            >
              <p className="text-xl font-semibold text-primary">{stat.value}</p>
              <p className="mt-1 text-[11px] font-medium leading-4 text-ink-muted">{stat.label}</p>
            </Link>
          ))}
        </div>
      )}
    </HomePanel>
  );
}
