import { Bell, ChevronRight, Clock3, Shield, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TravelActivityCard } from '@/components/home/TravelActivityCard';
import { PreviewNote } from '@/components/discovery/PreviewNote';
import { BackButton } from '@/components/layout/BackButton';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { groupService } from '@/services/groupService';
import { matchingService } from '@/services/matchingService';
import { tripService } from '@/services/tripService';
import { toApiError } from '@/services/ApiError';
import type { AppNotification } from '@/types/discovery';
import type { GroupSummary } from '@/types/group';
import type { InvitationView } from '@/types/matching';
import type { TripSummary } from '@/types/trip';
import { resolveActivity } from '@/utils/homeActivity';

const icons = [Bell, Users, Clock3, Shield];

export default function AppNotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [invitations, setInvitations] = useState<InvitationView[]>([]);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [error, setError] = useState<string>();
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      discoveryService.listNotifications(),
      matchingService.listInvitations(),
      groupService.listGroups(),
      tripService.listTrips(),
    ])
      .then(([notifications, inbox, nextGroups, nextTrips]) => {
        if (cancelled) return;
        setItems(notifications);
        setInvitations([...inbox.received, ...inbox.sent]);
        setGroups(nextGroups);
        setTrips(nextTrips);
      })
      .catch((caught) => {
        if (cancelled) return;
        setFailed(true);
        setError(toApiError(caught).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activity = useMemo(
    () =>
      items.slice(0, 4).map((item) => ({
        ...item,
        target: resolveActivity(item, { invitations, groups, trips }),
      })),
    [groups, invitations, items, trips],
  );

  const sections = [
    { key: 'today', label: 'Today', items: items.filter((item) => item.section === 'today') },
    { key: 'earlier', label: 'Earlier', items: items.filter((item) => item.section === 'earlier') },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.app)} />
        <div>
          <h1 className="text-2xl font-bold">Notifications</h1>
          <p className="text-sm text-ink-muted">You’re all caught up after these updates</p>
        </div>
      </div>

      <TravelActivityCard items={activity} loading={loading} failed={failed} />

      {sections.map((section) => (
        <section key={section.key} className="rise-in">
          <h2 className="mb-3 text-lg font-semibold">{section.label}</h2>
          <div className="overflow-hidden rounded-card bg-surface shadow-sm">
            {section.items.map((item, index) => {
              const Icon = icons[index % icons.length] ?? Bell;
              const open = openId === item.id;
              const target = resolveActivity(item, { invitations, groups, trips });
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (target.to !== paths.appNotifications) {
                      navigate(target.to);
                      return;
                    }
                    setOpenId(open ? null : item.id);
                  }}
                  className="flex w-full items-start gap-3 border-b border-line px-4 py-4 text-left last:border-0 hover:bg-primary-soft/60"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold">{item.title}</span>
                      {item.isNew && (
                        <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-semibold text-success">
                          New
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block text-sm text-ink-muted">{item.body}</span>
                    <span className="mt-1 block text-xs text-ink-muted">{item.timeLabel}</span>
                    {open && (
                      <span className="mt-2 block text-sm text-ink">
                        This update stays on Notifications because it does not point to a trip, chat or invitation.
                      </span>
                    )}
                  </span>
                  <ChevronRight className="mt-2 size-4 shrink-0 text-ink-muted" aria-hidden />
                </button>
              );
            })}
          </div>
        </section>
      ))}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <PreviewNote />
    </div>
  );
}
