import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

interface SiteHeaderProps {
  /** Compact header used during login and onboarding. */
  minimal?: boolean;
}

export function SiteHeader({ minimal = false }: SiteHeaderProps) {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo to={user?.onboardingComplete ? paths.app : paths.splash} />
        <nav className="flex shrink-0 items-center gap-2 sm:gap-3">
          {user?.onboardingComplete ? (
            <>
              <Link
                to={paths.appNotifications}
                aria-label="Notifications"
                className="relative hidden size-11 items-center justify-center rounded-full bg-surface text-ink shadow-sm lg:flex"
              >
                <Bell className="size-5" aria-hidden />
              </Link>
              <Link to={paths.appProfile} aria-label="Profile" className="hidden lg:block">
                <Avatar
                  name={`${user.firstName} ${user.lastName}`.trim()}
                  src={user.photoDataUrl}
                  className="size-10 text-sm"
                />
              </Link>
              <Link to={paths.app} className="lg:hidden">
                <Button fullWidth={false} className="h-11 whitespace-nowrap px-4 text-sm">
                  Open account
                </Button>
              </Link>
            </>
          ) : (
            <>
              {!minimal && (
                <Link
                  to={paths.login}
                  className="hidden whitespace-nowrap px-2 text-sm font-semibold text-ink hover:text-primary sm:inline"
                >
                  Log in
                </Link>
              )}
              <Link to={minimal ? paths.login : paths.signupPhone}>
                <Button fullWidth={false} className="h-11 whitespace-nowrap px-4 text-sm">
                  {minimal ? 'Log in' : 'Get started'}
                </Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
