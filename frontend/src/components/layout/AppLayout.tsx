import { Bell, Inbox } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { CustomizeRidesHost } from '@/components/home/CustomizeRidesHost';
import { SearchSessionHost } from '@/components/matching/SearchSessionHost';
import { Logo } from '@/components/brand/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { cn } from '@/utils/cn';
import { AppNav } from './AppNav';

const NAV_RAIL_KEY = 'rwm.navRail';

const readRailPreference = (): boolean => {
  try {
    return localStorage.getItem(NAV_RAIL_KEY) === 'expanded';
  } catch {
    return false;
  }
};

export function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const { theme } = useTheme();
  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Student';
  const [railExpanded, setRailExpanded] = useState(readRailPreference);
  const [unread, setUnread] = useState(false);
  const homeViewport = location.pathname === paths.app;
  const compactViewport = homeViewport || location.pathname === paths.appFind;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme === 'day' ? 'light' : 'dark';
    return () => {
      document.documentElement.dataset.theme = 'day';
      document.documentElement.style.colorScheme = 'light';
    };
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(NAV_RAIL_KEY, railExpanded ? 'expanded' : 'collapsed');
    } catch {
      // Preference stays in memory when storage is unavailable.
    }
  }, [railExpanded]);

  useEffect(() => {
    let cancelled = false;
    discoveryService
      .listNotifications()
      .then((items) => {
        if (!cancelled) setUnread(items.some((item) => item.isNew));
      })
      .catch(() => {
        if (!cancelled) setUnread(false);
      });
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  return (
    <div className="min-h-dvh bg-canvas pb-28 lg:pb-0">
      <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/90 backdrop-blur">
        <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Logo to={paths.app} />
          <div className="flex items-center gap-2">
            <Link
              to={paths.appInvitations}
              aria-label="Invitations"
              className="flex size-11 items-center justify-center rounded-full bg-surface text-ink shadow-sm transition hover:bg-primary-soft lg:hidden"
            >
              <Inbox className="size-5" aria-hidden />
            </Link>
            <Link
              to={paths.appNotifications}
              aria-label="Notifications"
              className="relative flex size-11 items-center justify-center rounded-full bg-surface text-ink shadow-sm transition hover:bg-primary-soft"
            >
              <Bell className="size-5" aria-hidden />
              {unread ? <span className="absolute right-2 top-2 size-2 rounded-full bg-primary" /> : null}
            </Link>
            <Link to={paths.appProfile} aria-label="Profile">
              <Avatar name={name} src={user?.photoDataUrl} className="size-10 text-sm" />
            </Link>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100dvh-4rem)]">
        <aside
          className={cn(
            'sticky top-16 z-30 hidden h-[calc(100dvh-4rem)] shrink-0 overflow-visible border-r border-line bg-surface transition-[width] duration-200 lg:block',
            railExpanded ? 'w-[13.75rem]' : 'w-[5rem]',
          )}
        >
          <AppNav variant="side" expanded={railExpanded} onToggle={() => setRailExpanded((value) => !value)} />
        </aside>
        <main
          key={location.pathname}
          className={cn(
            'page-enter min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-6',
            homeViewport
              ? 'lg:overflow-visible lg:py-4'
              : compactViewport
                ? 'lg:h-[calc(100dvh-4rem)] lg:overflow-hidden lg:py-3'
                : 'lg:px-8 lg:py-8',
          )}
        >
          <div className={cn('mx-auto w-full max-w-7xl', compactViewport && !homeViewport && 'lg:h-full')}>
            <Outlet />
          </div>
        </main>
      </div>
      <AppNav variant="bottom" />
      <CustomizeRidesHost />
      <SearchSessionHost />
    </div>
  );
}
