import { CarFront, CarTaxiFront, Filter, Plane, Search, TrainFront, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CampusTravelMap, type TravelMapMarker } from '@/components/home/CampusTravelMap';
import { DestinationTile, destinationIconFor, destinationKindFor } from '@/components/home/DestinationTile';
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
  { id: 'campus', name: 'Campus Rides', detail: 'Campus loop', destination: 'Campus loop', icon: destinationIconFor('campus'), kind: 'campus' as const },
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

export default function ExplorePage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [feed, setFeed] = useState<HomeFeed | null>(null);
  const [ready, setReady] = useState(false);
  const query = params.get('q') ?? '';
  const destination = params.get('destination') ?? '';
  const communityParam = params.get('community') ?? '';
  const community = communityParam === 'university' ? 'verified' : communityParam === 'compatible' ? 'university' : communityParam === 'general' ? 'general' : '';
  const date =
    params.get('today') === '1'
      ? `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(new Date().getDate()).padStart(2, '0')}`
      : (params.get('date') ?? '');
  const transport = params.get('transport') ?? '';
  const departureWindow = params.get('window') ?? '';
  const pickupDistance = params.get('distance') ?? '';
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
        departureWindow,
        pickup: pickupDistance && request ? request.pickup : '',
        pickupDistance,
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
  }, [community, date, departureWindow, destination, pickupDistance, query, ready, request, transport]);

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

  const clearParam = (key: string) => {
    const next = new URLSearchParams(params);
    next.delete(key);
    setParams(next);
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
            icon: destinationIconFor(destinationKindFor(place.name, place.detail)),
            kind: destinationKindFor(place.name, place.detail),
          })),
      ];
    }
    return popular.map((place) => {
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
      { id: 'map-main', label: 'Main Gate', kind: 'pickup', x: 16, y: 24, target: feed?.pickupDefault ?? 'Main Gate', placeKind: 'campus' },
      { id: 'map-hostel', label: 'Hostel 10', kind: 'pickup', x: 16, y: 50, target: 'Hostel 10', placeKind: 'campus' },
      { id: 'map-gate', label: 'Campus Gate', kind: 'pickup', x: 16, y: 76, target: 'Campus Gate', placeKind: 'campus' },
    ];
    const destinations: TravelMapMarker[] = destinationCards.slice(0, 3).map((card, index) => ({
      id: `map-dest-${card.id}`,
      label: card.name,
      kind: 'destination' as const,
      x: 80,
      y: 24 + index * 26,
      count: partnerCountFor(card.destination) || undefined,
      target: card.destination,
      placeKind: card.kind,
    }));
    const journeys: TravelMapMarker[] = leavingRides.slice(0, 2).map((ride, index) => ({
      id: `map-journey-${ride.id}`,
      label: ride.destination,
      kind: 'journey' as const,
      x: 48,
      y: 38 + index * 24,
      count: ride.seats || undefined,
      target: ride.destination,
      placeKind: destinationKindFor(ride.destination),
    }));
    return [...pickups, ...destinations, ...journeys];
  }, [destinationCards, feed?.pickupDefault, leavingRides, openPartners]);

  const selectedDestination = destinationCards.find(
    (card) => card.destination === destination || card.name === destination,
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="rise-in rounded-card border border-line bg-surface p-5 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Travel requests near campus</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Find your way together</h1>
            <p className="mt-2 max-w-2xl text-ink-muted">
              Choose a campus, station or airport route, then review students leaving in a similar window.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:w-72">
            <Button className="h-11 text-sm" withArrow onClick={() => navigate(request ? paths.appFind : paths.appRequest)}>
              {request ? 'Find a Partner' : 'Create request'}
            </Button>
            <Button className="h-11 text-sm" variant="secondary" onClick={() => navigate(paths.appPartners)}>
              Browse Partners
            </Button>
          </div>
        </div>

        {request ? (
          <div className="mt-4 grid gap-2 rounded-control bg-field px-4 py-3 sm:grid-cols-3">
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Pickup</p>
              <p className="mt-0.5 text-sm font-semibold">{request.pickup}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Destination</p>
              <p className="mt-0.5 text-sm font-semibold">{request.destination}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-ink-muted">Departure</p>
              <p className="mt-0.5 text-sm font-semibold">
                {formatTripDate(request.date)} · {formatTripTime(request.departure)}
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-4 text-sm text-ink-muted">Create a travel request to compare compatible students on your route.</p>
        )}

        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          {[
            { label: 'Shared cab', detail: 'Split a cab with students on your route.', icon: CarFront },
            { label: 'Auto', detail: 'Short rides around campus and nearby stops.', icon: CarTaxiFront },
            { label: 'Metro and station', detail: 'Connect with travellers going to the same station.', icon: TrainFront },
          ].map((mode) => {
            const Icon = mode.icon;
            return (
              <div key={mode.label} className="rounded-control border border-line bg-canvas px-3 py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className="size-4 text-primary" aria-hidden />
                  {mode.label}
                </span>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">{mode.detail}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rise-in flex flex-col gap-2 sm:flex-row">
        <label className="flex h-14 flex-1 items-center gap-3 rounded-control border border-line bg-field px-4">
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
        <Button
          className="h-14 sm:w-36"
          variant="secondary"
          onClick={() => navigate(`${paths.appFilters}?${params.toString()}`)}
        >
          <Filter className="size-4" aria-hidden />
          Filters
        </Button>
      </div>

      {destination || query || date || transport || departureWindow || pickupDistance || communityParam ? (
        <div className="flex flex-wrap items-center gap-2">
          {destination ? (
            <button
              type="button"
              onClick={() => clearParam('destination')}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1.5 text-sm font-semibold text-primary"
            >
              {selectedDestination?.name ?? destination}
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          {query ? (
            <button
              type="button"
              onClick={() => clearParam('q')}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium"
            >
              Search: {query}
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          {departureWindow ? (
            <button
              type="button"
              onClick={() => clearParam('window')}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium capitalize"
            >
              {departureWindow}
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          {pickupDistance ? (
            <button
              type="button"
              onClick={() => clearParam('distance')}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium"
            >
              Nearby pickup
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          {communityParam ? (
            <button
              type="button"
              onClick={() => clearParam('community')}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-sm font-medium"
            >
              {communityParam === 'university' ? 'University verified' : communityParam === 'compatible' ? 'Same campus' : 'Normal community'}
              <X className="size-3.5" aria-hidden />
            </button>
          ) : null}
          <p className="text-sm text-ink-muted">
            {partners.length} compatible {partners.length === 1 ? 'request' : 'requests'}
          </p>
        </div>
      ) : null}

      <section className="rise-in">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">{campus ? 'Campus destinations' : 'Popular destinations'}</h2>
            <p className="mt-0.5 text-sm text-ink-muted">Pick a destination to update your request and the partner list.</p>
          </div>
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
                selected={destination === card.destination || destination === card.name}
                partnerCount={openPartners.length > 0 ? partnerCountFor(card.destination) : undefined}
                onSelect={() => void rememberDestination(card.destination)}
                delayMs={160 + index * 40}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-card border border-line bg-surface p-4 text-sm text-ink-muted shadow-sm">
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
            void rememberPickup(marker.target ?? marker.label);
            return;
          }
          void rememberDestination(marker.target ?? marker.label);
        }}
      />

      <section className="rise-in">
        <div className="mb-3">
          <h2 className="text-lg font-semibold">{campus ? 'Leaving soon from campus' : 'Leaving soon'}</h2>
          <p className="mt-0.5 text-sm text-ink-muted">Open requests and forming groups you can join from this page.</p>
        </div>
        {leavingRides.length > 0 ? (
          <LeavingSoonList rides={leavingRides} onNeedRequest={persistRequest} />
        ) : (
          <p className="rounded-card border border-line bg-surface p-4 text-sm text-ink-muted shadow-sm">
            No shared journeys are leaving soon. Find a match or browse partners to start one.
          </p>
        )}
      </section>

      <section className="rise-in">
        <div className="mb-3">
          <h2 className="text-lg font-semibold">Compatible travel requests</h2>
          <p className="mt-0.5 text-sm text-ink-muted">Students whose route, date and community fit your current request.</p>
        </div>
        {!ready || loading ? (
          <PageLoader kind="cards" label="Looking for travel requests…" />
        ) : !request ? (
          <p className="rounded-card border border-line bg-surface p-5 text-ink-muted shadow-sm">
            Create a travel request to browse compatible partners.
          </p>
        ) : partners.length > 0 ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {partners.map((partner) => (
              <PartnerCard key={partner.requestId} partner={partner} showMatchPercent={partner.matchPercent > 0} />
            ))}
          </div>
        ) : (
          <p className="rounded-card border border-line bg-surface p-5 text-ink-muted shadow-sm">
            No compatible travel requests match this search.
          </p>
        )}
      </section>

      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
