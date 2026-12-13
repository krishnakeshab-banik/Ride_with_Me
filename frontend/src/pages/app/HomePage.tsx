import { ChevronRight, MapPin, Plane, TrainFront, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { HomeFeed } from '@/types/discovery';
import { draftFromSavedRequest, type PartnerCandidate } from '@/types/matching';
import { greetingForHour } from '@/utils/greeting';

const quickActions = [
  { label: 'Airport Run', icon: Plane, destination: 'CSMIA Terminal 2' },
  { label: 'Station Run', icon: TrainFront, destination: 'Dadar Station' },
  { label: 'Campus Rides', icon: Users, destination: 'Campus loop' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [error, setError] = useState<string>();
  const [destination, setDestination] = useState('');
  const campus = user?.community === 'university';

  useEffect(() => {
    if (!user) return;
    discoveryService
      .getHomeFeed(user)
      .then(setFeed)
      .catch((caught) => setError(toApiError(caught).message));

    const loadPartners = async () => {
      const remote = await matchingService.getMyTravelRequest();
      const local = discoveryService.getTravelRequest();
      const request = remote ? draftFromSavedRequest(remote) : local;
      if (!request) {
        setPartners([]);
        return;
      }
      if (!remote) await matchingService.createTravelRequest(user, request);
      setPartners(await matchingService.browse({
        query: '',
        destination: '',
        date: '',
        departure: '',
        pickup: '',
        community: '',
        seats: '',
        transport: '',
        sort: 'compatibility',
      }));
    };

    loadPartners().catch((caught) => setError(toApiError(caught).message));
  }, [user]);

  const openRequest = (nextDestination = destination) => {
    const params = new URLSearchParams();
    if (nextDestination.trim()) params.set('destination', nextDestination.trim());
    navigate(`${paths.appRequest}?${params.toString()}`);
  };

  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="rise-in flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">{feed?.locationLabel ?? 'Nearby'}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            {greetingForHour(new Date().getHours())}, {user.firstName}
          </h1>
          <p className="mt-2 max-w-xl text-ink-muted">
            {partners.length > 0
              ? `Travel with ${partners.length} compatible ${partners.length === 1 ? 'student' : 'students'} heading your way.`
              : campus
                ? 'Find verified campus students heading your way.'
                : 'Find travellers heading your way.'}
          </p>
        </div>
        <Avatar
          name={`${user.firstName} ${user.lastName}`}
          src={user.photoDataUrl}
          className="size-14 lg:hidden"
        />
      </div>

      {!campus && (
        <section className="rise-in rounded-card bg-primary-soft p-4" style={{ animationDelay: '60ms' }}>
          <p className="font-semibold text-primary">General Community</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">
            Personal email verified. Matches include compatible travellers across communities.
          </p>
        </section>
      )}

      <section className="rise-in rounded-card bg-surface p-4 shadow-sm sm:p-5" style={{ animationDelay: '90ms' }}>
        <button
          type="button"
          onClick={() => openRequest(feed?.pickupDefault)}
          className="flex w-full items-center gap-3 rounded-control bg-field px-4 py-3 text-left transition hover:bg-primary-soft"
        >
          <MapPin className="size-5 text-primary" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">Pickup</span>
            <span className="block font-medium">{feed?.pickupDefault ?? 'Choose a pickup point'}</span>
          </span>
          <ChevronRight className="size-5 text-ink-muted" aria-hidden />
        </button>
        <label className="mt-3 flex items-center gap-3 rounded-control bg-field px-4 py-3">
          <MapPin className="size-5 text-ink-muted" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">Destination</span>
            <input
              value={destination}
              onChange={(event) => setDestination(event.target.value)}
              placeholder="Where are you heading?"
              className="w-full bg-transparent font-medium outline-none placeholder:text-ink-muted"
            />
          </span>
        </label>
        <Button className="mt-4" withArrow onClick={() => openRequest()}>
          Find Travel Partners
        </Button>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="secondary" onClick={() => navigate(paths.appFind)}>
            Find a Partner
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.appPartners)}>
            Find Partners
          </Button>
        </div>
      </section>

      {campus ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => openRequest(action.destination)}
                  className="rise-in flex flex-col items-center gap-2 rounded-card bg-surface px-2 py-4 text-center shadow-sm transition hover:-translate-y-0.5"
                  style={{ animationDelay: `${120 + index * 40}ms` }}
                >
                  <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-xs font-semibold sm:text-sm">{action.label}</span>
                </button>
              );
            })}
          </div>

          <section className="rise-in" style={{ animationDelay: '260ms' }}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Leaving Soon from Campus</h2>
              <Link to={paths.appPartners} className="text-sm font-semibold text-primary">
                See all
              </Link>
            </div>
            {partners.length > 0 ? (
              <div className="grid gap-4">
                {partners.slice(0, 3).map((partner) => (
                  <PartnerCard key={partner.requestId} partner={partner} showMatchPercent={partner.matchPercent > 0} />
                ))}
              </div>
            ) : (
              <p className="rounded-card bg-surface p-4 text-sm text-ink-muted shadow-sm">
                No compatible students are listed yet. Create a travel request, then find or browse partners.
              </p>
            )}
          </section>
        </>
      ) : (
        <section className="rise-in" style={{ animationDelay: '160ms' }}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Popular destinations</h2>
            <Link to={paths.appExplore} className="text-sm font-semibold text-primary">
              Explore
            </Link>
          </div>
          <div className="overflow-hidden rounded-card bg-surface shadow-sm">
            {feed?.popularDestinations.map((place) => (
              <button
                key={place.id}
                type="button"
                onClick={() => openRequest(place.name)}
                className="flex w-full items-center gap-3 border-b border-line px-4 py-4 text-left last:border-0 hover:bg-primary-soft"
              >
                <span className="flex size-10 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <MapPin className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{place.name}</span>
                  <span className="block text-sm text-ink-muted">{place.detail}</span>
                </span>
                <ChevronRight className="size-5 text-ink-muted" aria-hidden />
              </button>
            ))}
          </div>
        </section>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
