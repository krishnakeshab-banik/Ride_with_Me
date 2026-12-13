import { Link, useNavigate } from 'react-router-dom';
import { JourneyMapIllustration } from '@/components/illustrations/JourneyMapIllustration';
import { TravelersIllustration } from '@/components/illustrations/TravelersIllustration';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';

const highlights = [
  {
    title: 'Find students on your route',
    body: 'See people travelling to the same station, airport or campus around the same time.',
  },
  {
    title: 'Share the cab fare',
    body: 'Compare estimated Uber, Ola and Rapido fares, then split the cost with your group.',
  },
  {
    title: 'Travel with a trusted community',
    body: 'Join with a verified campus email or the General Community if your university is not listed.',
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const startPath = user?.onboardingComplete ? paths.app : paths.signupPhone;

  return (
    <main>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-16">
        <div className="order-2 lg:order-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Campus rides, shared</p>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Your Journey,
            <br />
            Together.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            Find students travelling your way, share cab expenses and plan every journey more affordably.
          </p>
          <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <Button withArrow fullWidth={false} className="w-full sm:w-auto sm:min-w-40" onClick={() => navigate(startPath)}>
              {user?.onboardingComplete ? 'Open account' : 'Get started'}
            </Button>
            {!user?.onboardingComplete && (
              <Button
                variant="secondary"
                fullWidth={false}
                className="w-full sm:w-auto sm:min-w-32"
                onClick={() => navigate(paths.login)}
              >
                Log in
              </Button>
            )}
          </div>
        </div>
        <div className="order-1 rounded-card bg-primary-soft p-4 sm:p-8 lg:order-2">
          <JourneyMapIllustration className="w-full" />
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          {highlights.map((item) => (
            <article key={item.title} className="rounded-card bg-canvas p-5">
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-16">
        <div className="rounded-card bg-primary-soft p-4 sm:p-8">
          <TravelersIllustration className="w-full" />
        </div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Your next journey is better together.</h2>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-ink-muted">
            Ride With Me is a student mobility platform. Bookings and payments stay in the cab apps you already use.
          </p>
          <Link to={startPath} className="mt-6 inline-flex">
            <Button withArrow fullWidth={false} className="px-6">
              Start exploring
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
