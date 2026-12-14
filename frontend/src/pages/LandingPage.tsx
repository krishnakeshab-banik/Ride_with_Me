import { ArrowRight, CarFront, CarTaxiFront, MapPin, Menu, Plane, ShieldCheck, TrainFront, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/brand/Logo';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

const modes = [
  { label: 'Shared cab', detail: 'Split the fare with students on the same route.', icon: CarFront },
  { label: 'Auto', detail: 'Short campus and neighbourhood hops.', icon: CarTaxiFront },
  { label: 'Metro', detail: 'Station connections around the same time.', icon: TrainFront },
  { label: 'Airport', detail: 'Terminal runs planned with fellow travellers.', icon: Plane },
] as const;

const steps = [
  { title: 'Set the journey', body: 'Add pickup, destination, date and seats before you search.', icon: MapPin },
  { title: 'Find a partner', body: 'Match with students heading the same way, or browse requests yourself.', icon: Users },
  { title: 'Travel and split', body: 'Confirm the group, compare cab estimates, and share the cost.', icon: ShieldCheck },
] as const;

const navItems = [
  { href: '#how', label: 'How it works' },
  { href: '#routes', label: 'Routes' },
  { href: '#community', label: 'Community' },
] as const;

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const signedIn = Boolean(user?.onboardingComplete);
  const startPath = signedIn ? paths.app : paths.signupPhone;

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo to={paths.splash} />
          <nav className="hidden items-center gap-7 text-sm font-medium text-ink-muted md:flex" aria-label="Landing">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="transition hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            {!signedIn ? (
              <Link to={paths.login} className="hidden text-sm font-semibold text-ink transition hover:text-primary sm:inline">
                Log in
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => navigate(startPath)}
              className="inline-flex h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
            >
              {signedIn ? 'Open account' : 'Get started'}
            </button>
            <button
              type="button"
              className="flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink md:hidden"
              aria-expanded={menuOpen}
              aria-controls="landing-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav id="landing-menu" className="border-t border-line px-4 py-3 md:hidden" aria-label="Landing menu">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-control px-3 py-2.5 text-sm font-semibold text-ink"
                  onClick={closeMenu}
                >
                  {item.label}
                </a>
              ))}
              {!signedIn ? (
                <Link to={paths.login} className="rounded-control px-3 py-2.5 text-sm font-semibold text-primary" onClick={closeMenu}>
                  Log in
                </Link>
              ) : null}
            </div>
          </nav>
        ) : null}
      </header>

      <main>
        <section className="mx-auto w-full max-w-6xl px-4 pb-8 pt-8 sm:px-6 lg:px-8 lg:pb-12 lg:pt-12">
          <div className="grid items-end gap-8 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-10">
            <div className="order-2 lg:order-1">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Campus rides, shared</p>
              <h1 className="mt-4 text-[2.7rem] font-bold leading-[0.92] tracking-tight sm:text-6xl lg:text-[4.4rem]">
                <span className="block">Choose</span>
                <span className="block">a shared</span>
                <span className="block">journey</span>
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-ink-muted sm:text-lg">
                Ride With Me helps students find travel partners heading to the same place at a similar time, then share the cab and the fare.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate(startPath)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
                >
                  {signedIn ? 'Open account' : 'Get started'}
                  <ArrowRight className="size-4" aria-hidden />
                </button>
                <a
                  href="#how"
                  className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-6 text-sm font-semibold text-ink transition hover:border-primary-line hover:text-primary"
                >
                  How it works
                </a>
              </div>
            </div>

            <div className="relative order-1 min-h-[22rem] lg:order-2 lg:min-h-[34rem]">
              <figure className="absolute left-0 top-8 w-[46%] overflow-hidden rounded-[1.4rem] border border-line bg-surface shadow-sm sm:top-10">
                <img src="/landing/campus-cab.jpg" alt="A car on a campus road" className="aspect-[4/3] w-full object-cover" />
              </figure>
              <figure className="absolute right-0 top-0 h-[78%] w-[52%] overflow-hidden rounded-[1.8rem] border border-line bg-surface shadow-sm">
                <img
                  src="/landing/students-share.jpg"
                  alt="Students preparing to share a campus ride"
                  className="h-full w-full object-cover"
                />
              </figure>
              <figure className="absolute bottom-0 left-[8%] w-[58%] overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-sm">
                <img src="/landing/airport-run.jpg" alt="A car on an airport road" className="aspect-[16/10] w-full object-cover" />
              </figure>
              <div className="absolute -right-1 bottom-[18%] hidden size-[6.5rem] items-center justify-center rounded-full border border-primary-line bg-surface text-center shadow-sm lg:flex" aria-hidden>
                <p className="px-3 text-[10px] font-semibold uppercase leading-4 tracking-[0.14em] text-primary">
                  Shared rides
                  <span className="mt-1 block tracking-[0.08em]">Campus routes</span>
                </p>
              </div>
              <div className="absolute bottom-3 left-[12%] rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-sm">
                Shared cab
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-3 lg:px-8">
            <div>
              <p className="text-sm font-semibold">Campus community</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Join with a verified campus email, or use the General Community if your university is not listed.
              </p>
            </div>
            <div className="lg:border-x lg:border-line lg:px-8">
              <p className="text-sm font-semibold">Find students going your way</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Match by pickup, destination, date and seats. Cab bookings stay in Uber, Ola and Rapido.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold">Share the journey and the fare</p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Confirm a group, compare cab estimates, and settle the split after the ride.
              </p>
            </div>
          </div>
        </section>

        <section id="routes" className="mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Ways to travel</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">The routes students actually take</h2>
            <p className="mt-3 text-ink-muted">
              Choose the journey that matches your day, then find people leaving around the same time.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {modes.map((mode) => {
              const Icon = mode.icon;
              return (
                <article key={mode.label} className="rounded-card border border-line bg-surface p-5">
                  <span className="flex size-11 items-center justify-center rounded-control bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="mt-4 text-base font-semibold">{mode.label}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">{mode.detail}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section id="how" className="scroll-mt-20 border-y border-line bg-surface">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">How it works</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">From request to shared ride</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <article key={step.title} className="rounded-card border border-line bg-canvas p-5">
                    <div className="flex items-center justify-between">
                      <span className="flex size-11 items-center justify-center rounded-control bg-primary-soft text-primary">
                        <Icon className="size-5" aria-hidden />
                      </span>
                      <span className="text-sm font-semibold text-primary">0{index + 1}</span>
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{step.body}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="community" className="mx-auto flex w-full max-w-6xl scroll-mt-20 flex-col gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Community</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">Travel with a trusted student community</h2>
            <p className="mt-3 text-ink-muted">
              Create a travel request, browse compatible partners, and confirm a group before you book the cab.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(startPath)}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-on-primary transition hover:bg-primary-hover"
          >
            {signedIn ? 'Open account' : 'Create an account'}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      </main>

      <footer className="border-t border-line bg-surface">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>Ride With Me · Your Journey, Together.</p>
          <p>Student mobility platform. Cab bookings stay in Uber, Ola and Rapido.</p>
        </div>
      </footer>
    </div>
  );
}
