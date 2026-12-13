import { Compass, Home, Inbox, MessageCircle, Route, Search, UserRound, Users } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { cn } from '@/utils/cn';

const discover = [
  { to: paths.app, label: 'Home', icon: Home, end: true },
  { to: paths.appExplore, label: 'Explore', icon: Compass, end: false },
  { to: paths.appFind, label: 'Find a Partner', icon: Search, end: false },
  { to: paths.appPartners, label: 'Browse Partners', icon: Users, end: false },
  { to: paths.appInvitations, label: 'Invitations', icon: Inbox, end: false },
] as const;

const later = [
  { to: paths.appTrips, label: 'My Trips', icon: Route, end: false },
  { to: paths.appMessages, label: 'Messages', icon: MessageCircle, end: false },
  { to: paths.appProfile, label: 'Profile', icon: UserRound, end: false },
] as const;

const mobileItems = [
  { to: paths.app, label: 'Home', icon: Home, end: true },
  { to: paths.appExplore, label: 'Explore', icon: Compass, end: false },
  { to: paths.appTrips, label: 'My Trips', icon: Route, end: false },
  { to: paths.appMessages, label: 'Messages', icon: MessageCircle, end: false },
  { to: paths.appProfile, label: 'Profile', icon: UserRound, end: false },
] as const;

const isDiscoverActive = (pathname: string, to: string, end: boolean) => {
  if (end) return pathname === to;
  if (to === paths.appExplore) {
    return [paths.appExplore, paths.appFilters, paths.appRequest].some((path) => pathname === path || pathname.startsWith(`${path}/`));
  }
  if (to === paths.appPartners) return pathname === paths.appPartners || pathname.startsWith(`${paths.appPartners}/`);
  if (to === paths.appInvitations) return pathname === paths.appInvitations || pathname.startsWith(`${paths.appInvitations}/`);
  return pathname === to || pathname.startsWith(`${to}/`);
};

export function AppNav({ variant }: { variant: 'bottom' | 'side' }) {
  const location = useLocation();

  if (variant === 'bottom') {
    return (
      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-2 py-2 backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {mobileItems.map((item) => {
            const Icon = item.icon;
            const active = isDiscoverActive(location.pathname, item.to, item.end);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-control px-1 py-1 text-xs font-semibold transition',
                  active ? 'text-primary' : 'text-ink-muted',
                )}
              >
                <Icon className="size-5" aria-hidden />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    );
  }

  const renderGroup = (title: string, items: typeof discover | typeof later) => (
    <div>
      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-ink-muted">{title}</p>
      <div className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isDiscoverActive(location.pathname, item.to, item.end);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={cn(
                'flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition',
                active ? 'bg-primary-soft text-primary' : 'text-ink-muted hover:bg-primary-soft/70 hover:text-primary',
              )}
            >
              <Icon className="size-5" aria-hidden />
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </div>
  );

  return (
    <nav aria-label="App" className="flex h-full flex-col gap-6 overflow-y-auto px-3 py-5">
      {renderGroup('Discover', discover)}
      {renderGroup('Journey', later)}
    </nav>
  );
}
