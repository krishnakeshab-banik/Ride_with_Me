import { useNavigate } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { SkeletonGroup } from '@/components/ui/Skeleton';
import { paths } from '@/routes/paths';
import type { ActiveGroup } from '@/types/discovery';
import type { GroupSummary } from '@/types/group';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

interface JourneyGroupsCardProps {
  activeGroup: ActiveGroup | null;
  formingGroups: GroupSummary[];
  loading: boolean;
  failed: boolean;
}

export function JourneyGroupsCard({ activeGroup, formingGroups, loading, failed }: JourneyGroupsCardProps) {
  const navigate = useNavigate();
  const hasContent = Boolean(activeGroup) || formingGroups.length > 0;

  if (!hasContent && (loading || !failed)) return null;

  return (
    <HomePanel title="Campus journeys" actionLabel="Trips" actionTo={paths.appTrips} delayMs={200}>
      {loading ? (
        <div role="status" aria-label="Loading groups…">
          <SkeletonGroup kind="list" />
        </div>
      ) : failed && !activeGroup ? (
        <p className="text-sm text-ink-muted">Groups could not load. The rest of Home is still available.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {activeGroup ? (
            <button
              type="button"
              onClick={() => navigate(paths.appTrips)}
              className="rounded-control bg-field px-3 py-3 text-left transition hover:bg-primary-soft"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-semibold">{activeGroup.name}</span>
                <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                  Open
                </span>
              </span>
              <span className="mt-1 block text-sm text-ink-muted">{activeGroup.schedule}</span>
              <span className="mt-1 block text-xs text-ink-muted">
                {activeGroup.confirmedCount} confirmed · {activeGroup.seatsLeft}{' '}
                {activeGroup.seatsLeft === 1 ? 'seat' : 'seats'} left · {activeGroup.fareHint}
              </span>
            </button>
          ) : null}
          {formingGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              onClick={() => navigate(paths.appGroup.replace(':groupId', group.id))}
              className="rounded-control bg-field px-3 py-3 text-left transition hover:bg-primary-soft"
            >
              <span className="flex items-start justify-between gap-2">
                <span className="min-w-0 font-semibold">{group.name}</span>
                <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                  Forming
                </span>
              </span>
              <span className="mt-1 block text-sm text-ink-muted">
                {group.pickup} → {group.destination}
              </span>
              <span className="mt-1 block text-xs text-ink-muted">
                {formatTripDate(group.date)} · {formatTripTime(group.departure)} · {group.confirmedCount} confirmed
              </span>
            </button>
          ))}
        </div>
      )}
    </HomePanel>
  );
}
