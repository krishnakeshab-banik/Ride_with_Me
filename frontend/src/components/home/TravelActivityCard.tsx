import { Link } from 'react-router-dom';
import { HomePanel } from '@/components/home/HomePanel';
import { Avatar } from '@/components/ui/Avatar';
import { SkeletonGroup } from '@/components/ui/Skeleton';
import { paths } from '@/routes/paths';
import type { AppNotification } from '@/types/discovery';
import type { ActivityTarget } from '@/utils/homeActivity';

interface TravelActivityCardProps {
  items: Array<AppNotification & { target: ActivityTarget }>;
  loading: boolean;
  failed: boolean;
}

export function TravelActivityCard({ items, loading, failed }: TravelActivityCardProps) {
  return (
    <HomePanel title="Travel activity" actionLabel="See all" actionTo={paths.appNotifications} delayMs={140}>
      {loading ? (
        <div role="status" aria-label="Loading activity…">
          <SkeletonGroup kind="list" />
        </div>
      ) : failed ? (
        <p className="text-sm text-ink-muted">Activity could not load. The rest of Home is still available.</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-ink-muted">No travel updates yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.id}>
              <Link
                to={item.target.to}
                className="flex items-start gap-3 rounded-control px-1 py-1 transition hover:bg-primary-soft/60"
              >
                <span className="relative shrink-0">
                  <Avatar name={item.target.avatarName ?? item.title} src={item.target.avatarSrc} className="size-10 text-xs" />
                  {item.isNew ? (
                    <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full bg-primary" aria-label="Unread" />
                  ) : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold">{item.title}</span>
                    {item.isNew ? (
                      <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary">
                        Unread
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 line-clamp-2 block text-sm text-ink-muted">{item.body}</span>
                  <span className="mt-1 block text-xs text-ink-muted">{item.timeLabel}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </HomePanel>
  );
}
