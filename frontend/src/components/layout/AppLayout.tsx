import { Bell, Inbox } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { AppNav } from './AppNav';

export function AppLayout() {
  const location = useLocation();
  const { user } = useAuth();
  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Student';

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
              <span className="soft-pulse absolute right-2 top-2 size-2 rounded-full bg-primary" />
            </Link>
            <Link to={paths.appProfile} aria-label="Profile">
              <Avatar name={name} src={user?.photoDataUrl} className="size-10 text-sm" />
            </Link>
          </div>
        </div>
      </header>

      <div className="flex min-h-[calc(100dvh-4rem)]">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 border-r border-line bg-surface lg:block">
          <AppNav variant="side" />
        </aside>
        <main key={location.pathname} className="page-enter min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
      <AppNav variant="bottom" />
    </div>
  );
}
