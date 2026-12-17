import { Compass, Home, Inbox, LogOut, MessageCircle, PanelLeftClose, PanelLeftOpen, Route, Search, UserRound, Users } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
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
  if (to === paths.appTrips) {
    return (
      pathname === paths.appTrips ||
      pathname.startsWith(`${paths.appTrips}/`) ||
      pathname.startsWith('/app/groups/') ||
      pathname === paths.appFares ||
      pathname.startsWith(`${paths.appFares}/`)
    ) && !pathname.endsWith('/chat');
  }
  if (to === paths.appMessages) {
    return pathname === paths.appMessages || pathname.startsWith(`${paths.appMessages}/`) || pathname.endsWith('/chat');
  }
  return pathname === to || pathname.startsWith(`${to}/`);
};

interface AppNavProps {
  variant: 'bottom' | 'side';
  expanded?: boolean;
  onToggle?: () => void;
}

export function AppNav({ variant, expanded = false, onToggle }: AppNavProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const signOut = () => {
    logout();
    navigate(paths.login, { replace: true });
  };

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

  const renderItem = (item: (typeof discover)[number] | (typeof later)[number]) => {
    const Icon = item.icon;
    const active = isDiscoverActive(location.pathname, item.to, item.end);

    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        aria-label={item.label}
        className={cn(
          'group relative flex items-center rounded-control font-semibold outline-none transition',
          expanded ? 'gap-3 px-3 py-2.5 text-sm' : 'mx-auto size-11 justify-center',
          active
            ? 'bg-primary-soft text-primary'
            : 'text-ink-muted hover:bg-primary-soft/70 hover:text-primary',
        )}
      >
        {active && (
          <span
            className={cn(
              'absolute rounded-full bg-primary',
              expanded ? 'left-0 top-1/2 h-5 w-1 -translate-y-1/2' : 'inset-y-2 left-0 w-1',
            )}
            aria-hidden
          />
        )}
        <Icon className="size-5 shrink-0" aria-hidden />
        {expanded ? <span className="truncate">{item.label}</span> : null}
        {!expanded && (
          <span
            role="tooltip"
            className="pointer-events-none absolute left-[calc(100%+0.7rem)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-control bg-ink px-2.5 py-1.5 text-xs font-semibold text-on-ink opacity-0 shadow-sm transition group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {item.label}
          </span>
        )}
      </NavLink>
    );
  };

  const renderGroup = (title: string, items: typeof discover | typeof later) => (
    <div className="flex flex-col gap-1">
      {expanded ? (
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">{title}</p>
      ) : (
        <span className="sr-only">{title}</span>
      )}
      {items.map(renderItem)}
    </div>
  );

  const ToggleIcon = expanded ? PanelLeftClose : PanelLeftOpen;
  const toggleLabel = expanded ? 'Collapse navigation' : 'Expand navigation';

  return (
    <nav aria-label="App" className="flex h-full flex-col px-2.5 py-4">
      <div className="flex flex-1 flex-col gap-3">
        {renderGroup('Discover', discover)}
        <div className={cn('mx-auto bg-line', expanded ? 'h-px w-full' : 'h-px w-6')} aria-hidden />
        {renderGroup('Journey', later)}
      </div>
      <button
        type="button"
        onClick={signOut}
        aria-label="Log out"
        className={cn(
          'group relative mt-3 flex items-center rounded-control font-semibold text-ink-muted outline-none transition hover:bg-primary-soft/70 hover:text-primary',
          expanded ? 'gap-3 px-3 py-2.5 text-sm' : 'mx-auto size-11 justify-center',
        )}
      >
        <LogOut className="size-5 shrink-0" aria-hidden />
        {expanded ? <span>Log out</span> : null}
        {!expanded && (
          <span
            role="tooltip"
            className="pointer-events-none absolute left-[calc(100%+0.7rem)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-control bg-ink px-2.5 py-1.5 text-xs font-semibold text-on-ink opacity-0 shadow-sm transition group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            Log out
          </span>
        )}
      </button>
      {onToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={toggleLabel}
          aria-expanded={expanded}
          className={cn(
            'group relative mt-3 flex items-center rounded-control font-semibold text-ink-muted outline-none transition hover:bg-primary-soft/70 hover:text-primary',
            expanded ? 'gap-3 px-3 py-2.5 text-sm' : 'mx-auto size-11 justify-center',
          )}
        >
          <ToggleIcon className="size-5 shrink-0" aria-hidden />
          {expanded ? <span>Collapse</span> : null}
          {!expanded && (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-[calc(100%+0.7rem)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-control bg-ink px-2.5 py-1.5 text-xs font-semibold text-on-ink opacity-0 shadow-sm transition group-hover:opacity-100 group-focus-visible:opacity-100"
            >
              {toggleLabel}
            </span>
          )}
        </button>
      )}
    </nav>
  );
}
