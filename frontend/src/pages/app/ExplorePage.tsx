import { MapPin, Plane, Search, TrainFront, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CampusTravelMap, type TravelMapMarker } from '@/components/home/CampusTravelMap';
import { DestinationTile } from '@/components/home/DestinationTile';
import { LeavingSoonList, type LeavingRide } from '@/components/home/LeavingSoonList';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { Button } from '@/components/ui/Button';
import { PageLoader } from '@/components/ui/PageLoader';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { groupService } from '@/services/groupService';
import { matchingService } from '@/services/matchingService';
import { recentDestinationStore } from '@/services/recentDestinationStore';
import { ApiError, toApiError } from '@/services/ApiError';
import type { HomeFeed, PopularDestination, TravelRequestDraft } from '@/types/discovery';
import type { GroupSummary } from '@/types/group';
import { draftFromSavedRequest, type BrowsePartnerFilters, type PartnerCandidate } from '@/types/matching';
import { estimatedSeatShare } from '@/utils/homeFare';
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

export default function ExplorePage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [ready, setReady] = useState(false);
  const query = params.get('q') ?? '';
  const destination = params.get('destination') ?? '';
  const community = params.get('community') === 'university' ? 'verified' : '';
  const date = params.get('date') ?? '';
  const transport = params.get('transport') ?? '';
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [openPartners, setOpenPartners] = useState<PartnerCandidate[]>([]);
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [selectedMarker, setSelectedMarker] = useState<string>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);
  const campus = user?.community === 'university';

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      try {
        const local = discoveryService.getTravelRequest();
        const remote = await matchingService.getMyTravelRequest();
        const next = remote ? draftFromSavedRequest(remote) : local;
        if (!cancelled) setRequest(next);
        if (user && next && !remote) await matchingService.createTravelRequest(user, next);
        if (user) {
          const nextFeed = await discoveryService.getHomeFeed(user);
          if (!cancelled) setFeed(nextFeed);
        }
        const nextGroups = await groupService.listGroups();
        if (!cancelled) setGroups(nextGroups);
      } catch (caught) {
        if (!cancelled) setError(toApiError(caught).message);
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void prepare();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    if (!ready) return;
    if (!request) {
      setLoading(false);
      setPartners([]);
      setOpenPartners([]);
      return;
    }
    setLoading(true);
    Promise.all([
      matchingService.browse({
        query,
        destination,
        date,
        departure: '',
        pickup: '',
        community,
        seats: '',
        transport,
        sort: 'compatibility',
      }),
      matchingService.browse(emptyBrowseFilters),
    ])
      .then(([filtered, open]) => {
        setPartners(filtered);
        setOpenPartners(open);
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, [community, date, destination, query, ready, request, transport]);

  const rememberDestination = async (place: string) => {
    if (!user) return;
    recentDestinationStore.remember(user.id, place);
    const next = new URLSearchParams(params);
    next.set('destination', place);
    setParams(next);
    if (!request) return;
    const draft = { ...request, destination: place };
    setRequest(draft);
    try {
      await matchingService.createTravelRequest(user, draft);
      await discoveryService.saveTravelRequest(draft);
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  const rememberPickup = async (place: string) => {
    if (!user || !request) return;
    const draft = { ...request, pickup: place };
    setRequest(draft);
    try {
      await matchingService.createTravelRequest(user, draft);
      await discoveryService.saveTravelRequest(draft);
    } catch (caught) {
      setError(toApiError(caught).message);
    }
  };

  const persistRequest = async () => {
    if (!user || !request) {
      throw new ApiError('INVALID_REQUEST', 'Create a travel request before joining a ride.', 400);
    }
    await matchingService.createTravelRequest(user, request);
    await discoveryService.saveTravelRequest(request);
  };

  const destinationCards = useMemo(() => {
    const popular: PopularDestination[] = feed?.popularDestinations ?? [];
    if (campus) {
      return [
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
      ];
    }
    return popular.map((place) => ({
      id: place.id,
      name: place.name,
      detail: place.detail,
      destination: place.name,
      icon: MapPin,
      kind: place.name.toLowerCase().includes('station')
        ? ('station' as const)
        : place.name.toLowerCase().includes('terminal')
          ? ('airport' as const)
          : ('place' as const),
    }));
  }, [campus, feed]);

  const partnerCountFor = (place: string) =>
    openPartners.filter(
      (partner) =>
        partner.destination.toLowerCase().includes(place.toLowerCase()) || place.toLowerCase().includes(partner.destination.toLowerCase()),
    ).length;

  const formingGroups = useMemo(() => groups.filter((group) => group.status === 'forming'), [groups]);

  const leavingRides: LeavingRide[] = useMemo(() => {
    if (openPartners.length > 0) {
      return openPartners.slice(0, 3).map((partner) => ({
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
  }, [campus, formingGroups, openPartners]);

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
  }, [destinationCards, leavingRides, openPartners]);

  return (
    <div className="flex flex-col gap-5">
      <div className="rise-in">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Travel requests near campus</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Find your way together</h1>
        <p className="mt-2 text-ink-muted">Browse students who posted compatible travel requests, or start an automatic search.</p>
      </div>

      <label className="rise-in flex h-14 items-center gap-3 rounded-control bg-field px-4">
        <Search className="size-5 text-ink-muted" aria-hidden />
        <input
          value={query}
          onChange={(event) => {
            const next = new URLSearchParams(params);
            if (event.target.value) next.set('q', event.target.value);
            else next.delete('q');
            setParams(next);
          }}
          placeholder="Search destination or campus"
          className="w-full bg-transparent outline-none placeholder:text-ink-muted"
        />
      </label>

      {destination ? (
        <p className="text-sm text-ink-muted">
          Showing partners heading to <span className="font-semibold text-ink">{destination}</span>
        </p>
      ) : null}

      <section className="rise-in">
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
                partnerCount={openPartners.length > 0 ? partnerCountFor(card.destination) : undefined}
                onSelect={() => void rememberDestination(card.destination)}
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
            const pickupName = marker.label === 'Main Gate' ? (feed?.pickupDefault ?? request?.pickup ?? marker.label) : marker.label;
            void rememberPickup(pickupName);
            return;
          }
          void rememberDestination(marker.label);
        }}
      />

      <section className="rise-in">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{campus ? 'Leaving Soon from Campus' : 'Leaving soon'}</h2>
        </div>
        {leavingRides.length > 0 ? (
          <LeavingSoonList rides={leavingRides} onNeedRequest={persistRequest} />
        ) : (
          <p className="rounded-card bg-surface p-4 text-sm text-ink-muted shadow-sm">
            No shared journeys are leaving soon. Find a match or browse partners to start one.
          </p>
        )}
      </section>

      {!ready || loading ? (
        <PageLoader kind="cards" label="Looking for travel requests…" />
      ) : !request ? (
        <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">
          Create a travel request to browse compatible partners.
        </p>
      ) : partners.length > 0 ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {partners.map((partner) => (
            <PartnerCard key={partner.requestId} partner={partner} showMatchPercent={partner.matchPercent > 0} />
          ))}
        </div>
      ) : (
        <p className="rounded-card bg-surface p-5 text-ink-muted shadow-sm">No compatible travel requests match this search.</p>
      )}

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <Button withArrow onClick={() => navigate(request ? paths.appFind : paths.appRequest)}>
          {request ? 'Find a Partner' : 'Create Travel Request'}
        </Button>
        <Button variant="secondary" onClick={() => navigate(paths.appPartners)}>
          Find Partners
        </Button>
      </div>
    </div>
  );
}
