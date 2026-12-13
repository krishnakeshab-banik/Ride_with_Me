import { MapPin, Plane, TrainFront, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CampusTravelMap, type TravelMapMarker } from '@/components/home/CampusTravelMap';
import { DestinationTile } from '@/components/home/DestinationTile';
import { HomeBookingCard } from '@/components/home/HomeBookingCard';
import { LeavingSoonList, type LeavingRide } from '@/components/home/LeavingSoonList';
import { PendingInvitationsCard } from '@/components/home/PendingInvitationsCard';
import { RecentDestinations } from '@/components/home/RecentDestinations';
import { TravelActivityCard } from '@/components/home/TravelActivityCard';
import { TravelStatsCard } from '@/components/home/TravelStatsCard';
import { UpcomingTripsCard } from '@/components/home/UpcomingTripsCard';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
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
import { estimatedSeatShare } from '@/utils/homeFare';
import { destinationSuggestions, pickupSuggestions } from '@/utils/homePlaces';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';

const campusActions = [
  { id: 'airport', name: 'Airport Run', detail: 'CSMIA Terminal 2', destination: 'CSMIA Terminal 2', icon: Plane, kind: 'airport' as const },
  { id: 'station', name: 'Station Run', detail: 'Dadar Station', destination: 'Dadar Station', icon: TrainFront, kind: 'station' as const },
  { id: 'campus', name: 'Campus Rides', detail: 'Campus loop', destination: 'Campus loop', icon: Users, kind: 'campus' as const },
] as const;

const emptyBrowseFilters: BrowsePartnerFilters = {
  query: '',
  destination: '',
  date: '',
  departure: '',
  pickup: '',
  community: '',
  seats: '',
  transport: '',
  sort: 'compatibility',
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export default function HomePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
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
  const [selectedMarker, setSelectedMarker] = useState<string>();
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
  const formingGroups = useMemo(() => groups.filter((group) => group.status === 'forming'), [groups]);
  const latestActivity = useMemo(
    () =>
      notifications.slice(0, 4).map((item) => ({
        ...item,
        target: resolveActivity(item, { invitations, groups, trips }),
      })),
    [groups, invitations, notifications, trips],
  );

  const destinationCards = useMemo(() => {
    const popular: PopularDestination[] = feed?.popularDestinations ?? [];
    const cards = campus
      ? [
          ...campusActions.map((action) => ({
            id: action.id,
            name: action.name,
            detail: action.detail,
            destination: action.destination,
            icon: action.icon,
            kind: action.kind,
          })),
          ...popular
            .filter((place) => !campusActions.some((action) => action.destination === place.name || action.detail === place.name))
            .map((place) => ({
              id: place.id,
              name: place.name,
              detail: place.detail,
              destination: place.name,
              icon: MapPin,
              kind: 'place' as const,
            })),
        ]
      : popular.map((place) => ({
          id: place.id,
          name: place.name,
          detail: place.detail,
          destination: place.name,
          icon: MapPin,
          kind: place.name.toLowerCase().includes('station') ? ('station' as const) : place.name.toLowerCase().includes('terminal') ? ('airport' as const) : ('place' as const),
        }));
    return cards;
  }, [campus, feed]);

  const partnerCountFor = (place: string) =>
    partners.filter((partner) => partner.destination.toLowerCase().includes(place.toLowerCase()) || place.toLowerCase().includes(partner.destination.toLowerCase())).length;

  const leavingRides: LeavingRide[] = useMemo(() => {
    if (partners.length > 0) {
      return partners.slice(0, 3).map((partner) => ({
        id: partner.requestId,
        name: partner.name,
        photoDataUrl: partner.photoDataUrl,
        pickup: partner.pickup,
        destination: partner.destination,
        departureLabel: `${partner.date} · ${partner.departure}`,
        seats: partner.seatsAvailable,
        community: partner.community,
        verified: partner.universityVerified,
        estimatedShare: estimatedSeatShare(partner.pickupDistanceKm ?? 12, Math.max(2, partner.seatsAvailable + 1)),
        requestId: partner.requestId,
      }));
    }
    return formingGroups.slice(0, 3).map((group) => ({
      id: group.id,
      name: group.name,
      photoDataUrl: null,
      pickup: group.pickup,
      destination: group.destination,
      departureLabel: `${formatTripDate(group.date)} · ${formatTripTime(group.departure)}`,
      seats: group.seatsLeft,
      community: campus ? 'university' : 'general',
      verified: campus,
      estimatedShare: estimatedSeatShare(14, Math.max(2, group.confirmedCount + group.seatsLeft)),
      groupId: group.id,
    }));
  }, [campus, formingGroups, partners]);

  const savedPlaces = user ? profileService.getSettings(user.id).locations : [];
  const pickupPlaces = user ? pickupSuggestions(user, savedPlaces, feed?.pickupDefault) : [];
  const destinationPlaces = destinationSuggestions(
    feed?.popularDestinations ?? [],
    recent,
    partners.map((partner) => partner.destination),
  );

  const mapMarkers: TravelMapMarker[] = useMemo(() => {
    const pickups: TravelMapMarker[] = [
      { id: 'map-main', label: 'Main Gate', kind: 'pickup', x: 16, y: 70 },
      { id: 'map-hostel', label: 'Hostel 10', kind: 'pickup', x: 38, y: 48 },
      { id: 'map-gate', label: 'Campus Gate', kind: 'pickup', x: 24, y: 88 },
    ];
    const destinations: TravelMapMarker[] = destinationCards.slice(0, 3).map((card, index) => ({
      id: `map-dest-${card.id}`,
      label: card.detail,
      kind: 'destination' as const,
      x: 70 + (index % 2) * 14,
      y: 22 + index * 20,
      count: partnerCountFor(card.destination) || undefined,
    }));
    const journeys: TravelMapMarker[] = leavingRides.slice(0, 3).map((ride, index) => ({
      id: `map-journey-${ride.id}`,
      label: ride.destination,
      kind: 'journey' as const,
      x: 48 + index * 12,
      y: 42 + index * 10,
      count: ride.seats || undefined,
    }));
    return [...pickups, ...destinations, ...journeys];
  }, [destinationCards, leavingRides, partners]);

  if (!user) return null;

  const statusLine =
    partners.length > 0
      ? `Travel with ${partners.length} compatible ${partners.length === 1 ? 'student' : 'students'} heading your way.`
      : campus
        ? 'Find verified campus students heading your way.'
        : 'Find travellers heading your way.';

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(18.5rem,22.5rem)] lg:items-start">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="rise-in flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">{feed?.locationLabel ?? 'Nearby'}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {greetingForHour(new Date().getHours())}, {user.firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ink-muted sm:text-base">{statusLine}</p>
          </div>
          <Avatar name={`${user.firstName} ${user.lastName}`} src={user.photoDataUrl} className="size-14 lg:hidden" />
        </div>

        {!campus && (
          <section className="rise-in rounded-card bg-primary-soft p-4">
            <p className="font-semibold text-primary">General Community</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Personal email verified. Matches include compatible travellers across communities.
            </p>
          </section>
        )}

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
        />

        <RecentDestinations
          destinations={recent}
          onSelect={(next) => {
            setDestination(next);
            setRecent(recentDestinationStore.remember(user.id, next));
          }}
        />

        <section className="rise-in" style={{ animationDelay: '140ms' }}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{campus ? 'Campus destinations' : 'Popular destinations'}</h2>
          </div>
          {destinationCards.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {destinationCards.map((card, index) => (
                <DestinationTile
                  key={card.id}
                  name={card.name}
                  detail={card.detail}
                  icon={card.icon}
                  kind={card.kind}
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
            <p className="rounded-card bg-surface p-4 text-sm text-ink-muted shadow-sm">
              Destinations will appear here when the home feed loads.
            </p>
          )}
        </section>

        <CampusTravelMap
          markers={mapMarkers}
          selectedId={selectedMarker}
          onSelect={(marker) => {
            setSelectedMarker(marker.id);
            if (marker.kind === 'pickup') {
              const pickupName =
                marker.label === 'Main Gate' ? (feed?.pickupDefault ?? pickup) : marker.label;
              setPickup(pickupName);
              return;
            }
            setDestination(marker.label);
            setRecent(recentDestinationStore.remember(user.id, marker.label));
          }}
        />

        <section className="rise-in" style={{ animationDelay: '240ms' }}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{campus ? 'Leaving Soon from Campus' : 'Leaving soon'}</h2>
          </div>
          {leavingRides.length > 0 ? (
            <LeavingSoonList rides={leavingRides} onNeedRequest={persistRequest} />
          ) : (
            <p className="rounded-card bg-surface p-4 text-sm text-ink-muted shadow-sm">
              {campus
                ? 'No shared journeys are leaving soon. Find a match or browse partners to start one.'
                : 'No shared journeys are leaving soon. Find a match or browse partners to start one.'}
            </p>
          )}
        </section>
      </div>

      <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-20">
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
          onChanged={(next) =>
            setInvitations((current) => current.map((invitation) => (invitation.id === next.id ? next : invitation)))
          }
        />
        <TravelActivityCard items={latestActivity} loading={activityLoading} failed={activityFailed} />
      </aside>

      {error && (
        <p role="alert" className="text-sm text-danger lg:col-span-2">
          {error}
        </p>
      )}
    </div>
  );
}
