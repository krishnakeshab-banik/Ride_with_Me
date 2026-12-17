import { Bus, Compass, MessageCircle, Plane, Route, TrainFront, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CommunityModeToggle, type RideMode } from '@/components/home/CommunityModeToggle';
import { DestinationTile, destinationIconFor, destinationKindFor } from '@/components/home/DestinationTile';
import { HomeBookingCard } from '@/components/home/HomeBookingCard';
import { StudentVerificationModal } from '@/components/home/StudentVerificationModal';
import { PendingInvitationsCard } from '@/components/home/PendingInvitationsCard';
import { RecentDestinations } from '@/components/home/RecentDestinations';
import { TravelStatsCard } from '@/components/home/TravelStatsCard';
import { UpcomingTripsCard } from '@/components/home/UpcomingTripsCard';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { authService } from '@/services/authService';
import { discoveryService } from '@/services/discoveryService';
import { groupService } from '@/services/groupService';
import { matchingService } from '@/services/matchingService';
import { profileService } from '@/services/profileService';
import { recentDestinationStore } from '@/services/recentDestinationStore';
import { tripService } from '@/services/tripService';
import { ApiError, toApiError } from '@/services/ApiError';
import type { AppNotification, HomeFeed, PopularDestination } from '@/types/discovery';
import type { GroupSummary } from '@/types/group';
import { draftFromSavedRequest, type BrowsePartnerFilters, type InvitationView, type PartnerCandidate } from '@/types/matching';
import type { ProfileSummary } from '@/types/profile';
import type { TripSummary } from '@/types/trip';
import { greetingForHour } from '@/utils/greeting';
import { resolveActivity } from '@/utils/homeActivity';
import { destinationSuggestions, pickupSuggestions } from '@/utils/homePlaces';

const campusActions = [
  { id: 'airport', name: 'Airport Run', detail: 'CSMIA Terminal 2', destination: 'CSMIA Terminal 2', icon: Plane, kind: 'airport' as const },
  { id: 'station', name: 'Station Run', detail: 'Dadar Station', destination: 'Dadar Station', icon: TrainFront, kind: 'station' as const },
  { id: 'campus', name: 'Campus Rides', detail: 'Campus loop', destination: 'Campus loop', icon: Bus, kind: 'campus' as const },
] as const;

const emptyBrowseFilters: BrowsePartnerFilters = {
  query: '',
  destination: '',
  date: '',
  departure: '',
  departureWindow: '',
  pickup: '',
  pickupDistance: '',
  community: '',
  seats: '',
  transport: '',
  sort: 'compatibility',
};

const todayIso = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

export default function HomePage() {
  const navigate = useNavigate();
  const { user, setSession } = useAuth();
  const [verifyStudent, setVerifyStudent] = useState(false);
  const [modeLoading, setModeLoading] = useState(false);
  const [modeError, setModeError] = useState<string>();
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [invitations, setInvitations] = useState<InvitationView[]>([]);
  const [summary, setSummary] = useState<ProfileSummary | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [bookingError, setBookingError] = useState<string>();
  const [matching, setMatching] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [groupsLoading, setGroupsLoading] = useState(true);
  const [invitesLoading, setInvitesLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [tripsFailed, setTripsFailed] = useState(false);
  const [activityFailed, setActivityFailed] = useState(false);
  const [invitesFailed, setInvitesFailed] = useState(false);
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [date, setDate] = useState(todayIso);
  const [departure, setDeparture] = useState('17:30');
  const [seats, setSeats] = useState(2);
  const campus = user?.community === 'university';

  const loadTrips = () => {
    setTripsLoading(true);
    setTripsFailed(false);
    tripService
      .listTrips()
      .then(setTrips)
      .catch(() => setTripsFailed(true))
      .finally(() => setTripsLoading(false));
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const saved = discoveryService.getTravelRequest();
    setRecent(recentDestinationStore.list(user.id));
    if (saved) {
      setPickup(saved.pickup);
      setDestination(saved.destination);
      setDate(saved.date || todayIso());
      setDeparture(saved.departure || '17:30');
      setSeats(saved.seats || 2);
    } else if (user.usualDestination) {
      setDestination(user.usualDestination);
    }

    discoveryService
      .getHomeFeed(user)
      .then((next) => {
        if (cancelled) return;
        setFeed(next);
        setPickup((current) => current || next.pickupDefault);
      })
      .catch((caught) => {
        if (!cancelled) setError(toApiError(caught).message);
      });

    const loadPartners = async () => {
      const remote = await matchingService.getMyTravelRequest();
      const local = discoveryService.getTravelRequest();
      const request = remote ? draftFromSavedRequest(remote) : local;
      if (!request) {
        if (!cancelled) setPartners([]);
        return;
      }
      if (!saved && !remote) {
        setPickup(request.pickup);
        setDestination(request.destination);
        setDate(request.date);
        setDeparture(request.departure);
        setSeats(request.seats);
      }
      if (!remote) await matchingService.createTravelRequest(user, request);
      const next = await matchingService.browse(emptyBrowseFilters);
      if (!cancelled) setPartners(next);
    };

    loadPartners().catch((caught) => {
      if (!cancelled) setError(toApiError(caught).message);
    });

    loadTrips();

    discoveryService
      .listNotifications()
      .then((next) => {
        if (!cancelled) setNotifications(next);
      })
      .catch(() => {
        if (!cancelled) setActivityFailed(true);
      })
      .finally(() => {
        if (!cancelled) setActivityLoading(false);
      });

    groupService
      .listGroups()
      .then((next) => {
        if (!cancelled) setGroups(next);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setGroupsLoading(false);
      });

    matchingService
      .listInvitations()
      .then((inbox) => {
        if (!cancelled) setInvitations([...inbox.received, ...inbox.sent]);
      })
      .catch(() => {
        if (!cancelled) setInvitesFailed(true);
      })
      .finally(() => {
        if (!cancelled) setInvitesLoading(false);
      });

    tripService
      .getProfileSummary()
      .then((next) => {
        if (!cancelled) setSummary(next);
      })
      .catch(() => {
        if (!cancelled) setSummary({ completedJourneys: 0, ratingCount: 0, averageRating: null });
      })
      .finally(() => {
        if (!cancelled) setStatsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  const persistRequest = async () => {
    if (!user) return;
    if (!pickup.trim() || !destination.trim() || !date || !departure) {
      throw new ApiError('INVALID_REQUEST', 'Add a pickup, destination, date and departure time.', 400);
    }
    const draft = {
      pickup: pickup.trim(),
      destination: destination.trim(),
      date,
      departure,
      flexibility: '15' as const,
      seats,
    };
    await matchingService.createTravelRequest(user, draft);
    await discoveryService.saveTravelRequest(draft);
    setRecent(recentDestinationStore.remember(user.id, draft.destination));
  };

  const startJourney = async (mode: 'match' | 'browse') => {
    setBookingError(undefined);
    if (mode === 'match') setMatching(true);
    else setBrowsing(true);
    try {
      await persistRequest();
      navigate(mode === 'match' ? paths.appFind : paths.appPartners);
    } catch (caught) {
      setBookingError(toApiError(caught).message);
    } finally {
      setMatching(false);
      setBrowsing(false);
    }
  };

  const upcoming = useMemo(
    () =>
      trips
        .filter((trip) => trip.status === 'upcoming' || trip.status === 'ongoing')
        .sort((left, right) => `${left.date}${left.departure}`.localeCompare(`${right.date}${right.departure}`)),
    [trips],
  );

  const latestActivity = useMemo(
    () =>
      notifications.slice(0, 2).map((item) => ({
        ...item,
        target: resolveActivity(item, { invitations, groups, trips }),
      })),
    [groups, invitations, notifications, trips],
  );

  const formingGroups = groups.filter((group) => group.status === 'forming').length;

  const destinationCards = useMemo(() => {
    const popular: PopularDestination[] = feed?.popularDestinations ?? [];
    const popularCards = popular.map((place) => {
      const kind = destinationKindFor(place.name, place.detail);
      return {
        id: place.id,
        name: place.name,
        detail: place.detail,
        destination: place.name,
        icon: destinationIconFor(kind),
        kind,
      };
    });
    const extras = campus
      ? campusActions
          .filter((action) => !popularCards.some((card) => card.destination === action.destination || card.detail === action.detail))
          .map((action) => ({
            id: action.id,
            name: action.name,
            detail: action.detail,
            destination: action.destination,
            icon: action.icon,
            kind: action.kind,
          }))
      : [];
    return [...popularCards, ...extras].slice(0, 3);
  }, [campus, feed]);

  const partnerCountFor = (place: string) =>
    partners.filter(
      (partner) =>
        partner.destination.toLowerCase().includes(place.toLowerCase()) || place.toLowerCase().includes(partner.destination.toLowerCase()),
    ).length;

  const savedPlaces = user ? profileService.getSettings(user.id).locations : [];
  const pickupPlaces = user ? pickupSuggestions(user, savedPlaces, feed?.pickupDefault) : [];
  const destinationPlaces = destinationSuggestions(
    feed?.popularDestinations ?? [],
    recent,
    partners.map((partner) => partner.destination),
  );

  if (!user) return null;

  const shortcuts = [
    { label: 'My Groups', to: paths.appTrips, icon: Users, count: formingGroups },
    { label: 'My Trips', to: paths.appTrips, icon: Route, count: upcoming.length },
    { label: 'Messages', to: paths.appMessages, icon: MessageCircle, count: 0 },
    { label: 'Discover', to: paths.appExplore, icon: Compass, count: partners.length },
  ];

  return (
    <div className="grid min-h-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(18.5rem,21.5rem)] lg:items-start lg:gap-4">
      <div className="grid min-h-0 min-w-0 content-start gap-3">
        <div className="rise-in relative flex items-start justify-between gap-3 overflow-hidden rounded-card px-1 py-1">
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-primary">{feed?.locationLabel ?? 'Nearby'}</p>
            <h1 className="mt-0.5 text-[28px] font-bold leading-8 tracking-tight">
              {greetingForHour(new Date().getHours())}, {user.firstName}
            </h1>
            <p className="mt-1 text-sm text-ink-muted">Where are we heading today?</p>
          </div>
          <div className="pointer-events-none hidden h-12 w-28 shrink-0 sm:block" aria-hidden>
            <svg viewBox="0 0 112 48" className="h-full w-full">
              <path d="M4 34c18-16 28-8 42-18s24-4 38 6 16 8 24 2" fill="none" stroke="var(--color-primary)" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
              <circle cx="18" cy="28" r="2.4" fill="var(--color-primary)" />
              <circle cx="92" cy="20" r="2.4" fill="var(--color-primary)" />
            </svg>
          </div>
          <Avatar name={`${user.firstName} ${user.lastName}`} src={user.photoDataUrl} className="size-11 lg:hidden" />
        </div>

        <div className="flex flex-col items-start gap-2">
          <CommunityModeToggle
            value={user.community}
            disabled={modeLoading}
            onChange={(mode: RideMode) => {
              if (mode === user.community) return;
              if (mode === 'university' && !(user.campusVerified || user.community === 'university')) {
                setVerifyStudent(true);
                return;
              }
              setModeLoading(true);
              setModeError(undefined);
              void authService
                .setCommunity(mode)
                .then(async (session) => {
                  setSession(session);
                  await matchingService.syncProfile(session.user).catch(() => undefined);
                })
                .catch((caught) => setModeError(toApiError(caught).message))
                .finally(() => setModeLoading(false));
            }}
          />
          {modeError ? (
            <p role="alert" className="text-sm text-danger">
              {modeError}
            </p>
          ) : null}
        </div>

        <HomeBookingCard
          pickup={pickup}
          destination={destination}
          date={date}
          departure={departure}
          seats={seats}
          pickupPlaces={pickupPlaces}
          destinationPlaces={destinationPlaces}
          error={bookingError}
          matching={matching}
          browsing={browsing}
          onPickup={setPickup}
          onDestination={setDestination}
          onDate={setDate}
          onDeparture={setDeparture}
          onSeats={setSeats}
          onFindMatch={() => void startJourney('match')}
          onBrowse={() => void startJourney('browse')}
          minDate={todayIso()}
        />

        <nav aria-label="Quick navigation" className="rise-in grid grid-cols-2 gap-2 sm:grid-cols-4" style={{ animationDelay: '110ms' }}>
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="relative flex min-h-[3.75rem] items-center gap-2.5 rounded-card border border-line/70 bg-surface px-3 py-2 shadow-sm transition hover:border-primary-line hover:bg-primary-soft/40"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="min-w-0 text-sm font-semibold">{item.label}</span>
                {item.count > 0 ? (
                  <span className="absolute right-2 top-2 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-4 text-on-primary">
                    {item.count > 9 ? '9+' : item.count}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <RecentDestinations
          destinations={recent}
          onSelect={(next) => {
            setDestination(next);
            setRecent(recentDestinationStore.remember(user.id, next));
          }}
        />

        <section className="rise-in" style={{ animationDelay: '140ms' }}>
          <h2 className="mb-1.5 text-sm font-semibold">Popular destinations</h2>
          {destinationCards.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {destinationCards.map((card, index) => (
                <DestinationTile
                  key={card.id}
                  name={card.name}
                  detail={card.detail}
                  icon={card.icon}
                  kind={card.kind}
                  dense
                  selected={destination === card.destination}
                  partnerCount={partners.length > 0 ? partnerCountFor(card.destination) : undefined}
                  onSelect={() => {
                    setDestination(card.destination);
                    setRecent(recentDestinationStore.remember(user.id, card.destination));
                  }}
                  delayMs={160 + index * 40}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-card border border-line/70 bg-surface p-3 text-sm text-ink-muted shadow-sm">
              Destinations will appear here when the home feed loads.
            </p>
          )}
        </section>
      </div>

      <aside className="grid min-h-0 min-w-0 content-start gap-3">
        <TravelStatsCard
          completedRides={summary?.completedJourneys ?? 0}
          activeGroups={groups.length}
          travelPartners={partners.length}
          loading={statsLoading || groupsLoading}
        />
        <UpcomingTripsCard
          trip={upcoming[0] ?? null}
          extraCount={Math.max(0, upcoming.length - 1)}
          loading={tripsLoading}
          failed={tripsFailed}
          onRetry={loadTrips}
        />
        <PendingInvitationsCard
          invitations={invitations}
          loading={invitesLoading}
          failed={invitesFailed}
          activity={latestActivity}
          activityLoading={activityLoading}
          activityFailed={activityFailed}
          onChanged={(next) =>
            setInvitations((current) => current.map((invitation) => (invitation.id === next.id ? next : invitation)))
          }
        />
      </aside>

      {error ? (
        <p role="alert" className="text-sm text-danger lg:col-span-2">
          {error}
        </p>
      ) : null}

      {verifyStudent ? (
        <StudentVerificationModal
          currentUniversityName={user.universityName}
          onClose={() => setVerifyStudent(false)}
          onVerified={(session) => {
            setSession(session);
            setVerifyStudent(false);
          }}
        />
      ) : null}
    </div>
  );
}
