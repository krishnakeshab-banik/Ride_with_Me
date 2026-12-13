import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RadarSearch } from '@/components/matching/RadarSearch';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { isSearchRunning, matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { TravelRequestDraft } from '@/types/discovery';
import { draftFromSavedRequest, searchStatusLabel, type MatchSearch } from '@/types/matching';

export default function FindPartnerPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState<MatchSearch | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    let cancelled = false;
    const loadRequest = async () => {
      try {
        const local = discoveryService.getTravelRequest();
        const remote = await matchingService.getMyTravelRequest();
        const next = remote ? draftFromSavedRequest(remote) : local;
        if (!cancelled) setRequest(next);
      } catch (caught) {
        if (!cancelled) {
          setRequest(discoveryService.getTravelRequest());
          setError(toApiError(caught).message);
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    };
    void loadRequest();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!user || !request || !ready) return;
    let cancelled = false;
    const start = async () => {
      try {
        await matchingService.createTravelRequest(user, request);
        const next = await matchingService.startSearch(user);
        if (!cancelled) setSearch(next);
      } catch (caught) {
        if (!cancelled) setError(toApiError(caught).message);
      }
    };
    void start();
    return () => {
      cancelled = true;
    };
  }, [ready, request, user]);

  useEffect(() => {
    if (!search || (!isSearchRunning(search.status) && search.status !== 'no_matches')) return;
    const timer = window.setInterval(() => {
      matchingService
        .getSearch(search.id)
        .then(setSearch)
        .catch((caught) => setError(toApiError(caught).message));
    }, 700);
    return () => window.clearInterval(timer);
  }, [search?.id, search?.status]);

  if (!ready) return <p className="text-sm text-ink-muted">Preparing your travel request…</p>;

  if (!request) {
    return (
      <section className="rounded-card bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Find a Partner</h1>
        <p className="mt-2 text-ink-muted">Create a travel request before the automatic search can start.</p>
        <Button className="mt-4" onClick={() => navigate(paths.appRequest)}>
          Create Travel Request
        </Button>
      </section>
    );
  }

  const status = search?.status ?? 'initialising';
  const statusLabel = search?.message ?? searchStatusLabel[status];
  const running = isSearchRunning(status) || status === 'no_matches';

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={() => navigate(paths.app)} />
        <div>
          <h1 className="text-2xl font-bold">Find a Partner</h1>
          <p className="text-sm text-ink-muted">{statusLabel}</p>
        </div>
      </div>

      <RadarSearch
        status={status}
        radiusKm={search?.radiusKm ?? 2}
        pickup={request.pickup}
        destination={request.destination}
        candidates={status === 'match_found' ? (search?.candidates ?? []) : []}
      />

      <section className="rounded-card bg-primary-soft p-5 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-surface text-primary shadow-sm">
          <Heart className="size-6" aria-hidden />
        </span>
        <h2 className="mt-3 text-xl font-bold">
          {status === 'match_found'
            ? 'Compatible partner found'
            : status === 'no_matches'
              ? 'No matches yet'
              : status === 'cancelled'
                ? 'Search cancelled'
                : 'Finding your travel partners'}
        </h2>
        <p className="mt-2 text-sm text-ink-muted">{statusLabel}</p>
      </section>

      {running && (
        <div className="grid gap-3">
          {[0, 1].map((item) => (
            <div key={item} className="h-24 animate-pulse rounded-card bg-surface shadow-sm" />
          ))}
        </div>
      )}

      <section className="rounded-card bg-surface p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your journey</p>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-control bg-field px-3 py-2">
            <dt className="text-ink-muted">Pickup</dt>
            <dd className="font-semibold">{request.pickup}</dd>
          </div>
          <div className="rounded-control bg-field px-3 py-2">
            <dt className="text-ink-muted">Destination</dt>
            <dd className="font-semibold">{request.destination}</dd>
          </div>
          <div className="rounded-control bg-field px-3 py-2">
            <dt className="text-ink-muted">Date</dt>
            <dd className="font-semibold">{request.date}</dd>
          </div>
          <div className="rounded-control bg-field px-3 py-2">
            <dt className="text-ink-muted">Departure</dt>
            <dd className="font-semibold">{request.departure}</dd>
          </div>
        </dl>
      </section>

      {status === 'match_found' && search && (
        <div className="grid gap-4 lg:grid-cols-2">
          {search.candidates.map((partner) => (
            <PartnerCard key={partner.requestId} partner={partner} />
          ))}
        </div>
      )}

      {status === 'no_matches' && (
        <section className="rounded-card bg-surface p-4 shadow-sm">
          <p className="font-semibold">No compatible partners are currently available.</p>
          <p className="mt-1 text-sm text-ink-muted">
            The search stays active until it expires. You can keep looking, change preferences, or browse partners manually.
          </p>
        </section>
      )}

      {(status === 'cancelled' || status === 'expired' || status === 'error' || error) && (
        <p role="alert" className="text-sm text-danger">
          {error ?? statusLabel}
        </p>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        {search && (status === 'no_matches' || status === 'match_found') && (
          <Button
            variant="secondary"
            onClick={() => {
              matchingService.continueSearch(search.id).then(setSearch).catch((caught) => setError(toApiError(caught).message));
            }}
          >
            Continue Searching
          </Button>
        )}
        <Button variant="secondary" onClick={() => navigate(paths.appRequest)}>
          Change search preferences
        </Button>
        <Link to={paths.appPartners}>
          <Button variant="secondary">Browse Partners</Button>
        </Link>
        {search && status !== 'cancelled' && status !== 'expired' && (
          <Button
            onClick={() => {
              matchingService.cancelSearch(search.id).then(setSearch).catch((caught) => setError(toApiError(caught).message));
            }}
          >
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
