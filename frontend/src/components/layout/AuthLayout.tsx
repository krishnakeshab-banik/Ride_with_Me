import { Outlet, useLocation } from 'react-router-dom';
import { JourneyMapIllustration } from '@/components/illustrations/JourneyMapIllustration';
import { SiteHeader } from './SiteHeader';

/** Website shell for login and onboarding. Forms sit in a card, not a phone frame. */
export function AuthLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SiteHeader minimal />
      <main className="mx-auto grid w-full min-w-0 max-w-6xl flex-1 content-start items-start gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(24rem,32rem)] lg:gap-12 lg:px-8 lg:py-10">
        <aside className="hidden rounded-card bg-primary-soft p-8 lg:block">
          <JourneyMapIllustration className="mb-6 w-full" />
          <p className="text-3xl font-bold leading-tight tracking-tight">Your Journey, Together.</p>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            Find students heading your way, share the ride and split the fare.
          </p>
        </aside>
        <section key={location.pathname} className="page-enter w-full min-w-0 rounded-card bg-surface p-5 shadow-sm sm:p-8">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
