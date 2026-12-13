import { Check, Clock3, MapPin, Navigation, Search, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { draftFromSavedRequest, searchStatusLabel, type MatchSearch, type SearchStatus } from '@/types/matching';
import { formatTripDate, formatTripTime } from '@/utils/tripFormat';
import { cn } from '@/utils/cn';

const stages: Array<{ id: SearchStatus; label: string }> = [
  { id: 'searching_nearby', label: 'Nearby' },
  { id: 'checking_destination', label: 'Route' },
  { id: 'checking_time', label: 'Time' },
  { id: 'finding_partners', label: 'Partners' },
];

const stageIndex = (status: SearchStatus) => {
  if (status === 'initialising') return 0;
  if (status === 'match_found' || status === 'no_matches') return stages.length;
  const index = stages.findIndex((stage) => stage.id === status);
  return index < 0 ? 0 : index;
};

const headlineFor = (status: SearchStatus, count: number) => {
  if (status === 'match_found') return count === 1 ? 'Compatible partner found' : `${count} compatible partners found`;
  if (status === 'no_matches') return 'No matches yet';
  if (status === 'cancelled') return 'Search cancelled';
  if (status === 'expired') return 'Search expired';
  if (status === 'error') return 'Search could not finish';
  return 'Finding your travel partners';
};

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

  if (!ready) {
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,22rem)]">
        <div className="h-[26rem] animate-pulse rounded-card bg-surface shadow-sm" />
        <div className="flex flex-col gap-4">
          <div className="h-40 animate-pulse rounded-card bg-surface shadow-sm" />
          <div className="h-48 animate-pulse rounded-card bg-surface shadow-sm" />
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <section className="mx-auto max-w-xl rounded-card bg-surface p-6 shadow-sm sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Automatic matching</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Find a Partner</h1>
        <p className="mt-2 text-ink-muted">Plan a shared journey first. The search then looks for students heading the same way.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button withArrow onClick={() => navigate(paths.app)}>
            Plan on Home
          </Button>
          <Button variant="secondary" onClick={() => navigate(paths.appRequest)}>
            Create Travel Request
          </Button>
        </div>
      </section>
    );
  }

  const status = search?.status ?? 'initialising';
  const statusLabel = search?.message ?? searchStatusLabel[status];
  const searching = isSearchRunning(status);
  const candidates = status === 'match_found' ? (search?.candidates ?? []) : [];
  const activeStage = stageIndex(status);
  const canContinue = Boolean(search && (status === 'no_matches' || status === 'match_found'));
  const canCancel = Boolean(search && status !== 'cancelled' && status !== 'expired');

  return (
    <div className="flex flex-col gap-5">
      <div className="rise-in flex items-start gap-3">
        <BackButton onClick={() => navigate(paths.app)} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Automatic matching</p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">Find a Partner</h1>
            <span
              className={cn(
                'rounded-full px-2.5 py-1 text-xs font-semibold',
                status === 'match_found'
                  ? 'bg-success-soft text-success'
                  : status === 'error'
                    ? 'bg-danger-soft text-danger'
                    : 'bg-primary-soft text-primary',
              )}
            >
              {status === 'match_found'
                ? 'Match found'
                : status === 'no_matches'
                  ? 'Searching'
                  : status === 'cancelled'
                    ? 'Cancelled'
                    : status === 'expired'
                      ? 'Expired'
                      : status === 'error'
                        ? 'Error'
                        : 'Live search'}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted">{statusLabel}</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18.5rem,22.5rem)] lg:items-start">
        <div className="flex min-w-0 flex-col gap-5">
          <RadarSearch
            status={status}
            radiusKm={search?.radiusKm ?? 2}
            pickup={request.pickup}
            destination={request.destination}
            candidates={candidates}
          />

          {searching && (
            <div className="grid gap-3 sm:grid-cols-2">
              {[0, 1].map((item) => (
                <div key={item} className="rounded-card bg-surface p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="size-12 animate-pulse rounded-full bg-field" />
                    <div className="flex-1">
                      <div className="h-3 w-28 animate-pulse rounded-full bg-field" />
                      <div className="mt-2 h-3 w-40 animate-pulse rounded-full bg-field" />
                    </div>
                  </div>
                  <div className="mt-4 h-16 animate-pulse rounded-control bg-field" />
                </div>
              ))}
            </div>
          )}

          {status === 'match_found' && candidates.length > 0 && (
            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold">Compatible partners</h2>
                <p className="text-sm text-ink-muted">
                  {candidates.length} {candidates.length === 1 ? 'student' : 'students'}
                </p>
              </div>
              <div className="grid gap-4">
                {candidates.map((partner) => (
                  <PartnerCard key={partner.requestId} partner={partner} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-20">
          <section className="rise-in rounded-card bg-surface p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                {status === 'match_found' ? <Users className="size-5" aria-hidden /> : <Search className="size-5" aria-hidden />}
              </span>
              <div>
                <h2 className="text-lg font-bold">{headlineFor(status, candidates.length)}</h2>
                <p className="mt-1 text-sm text-ink-muted">{statusLabel}</p>
              </div>
            </div>

            <ol className="mt-4 grid grid-cols-4 gap-2">
              {stages.map((stage, index) => {
                const complete = activeStage > index || status === 'match_found';
                const current = activeStage === index && searching;
                return (
                  <li key={stage.id} className="text-center">
                    <span
                      className={cn(
                        'mx-auto flex size-8 items-center justify-center rounded-full text-xs font-semibold',
                        complete
                          ? 'bg-primary text-on-primary'
                          : current
                            ? 'bg-primary-soft text-primary'
                            : 'bg-field text-ink-muted',
                      )}
                    >
                      {complete ? <Check className="size-3.5" aria-hidden /> : index + 1}
                    </span>
                    <span className="mt-1 block text-[11px] font-semibold text-ink-muted">{stage.label}</span>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="rise-in rounded-card bg-surface p-5 shadow-sm" style={{ animationDelay: '60ms' }}>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your journey</p>
            <div className="mt-3 rounded-control bg-field px-3 py-3">
              <p className="flex items-start gap-2 text-sm font-semibold">
                <Navigation className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {request.pickup}
              </p>
              <p className="mt-2 flex items-start gap-2 text-sm font-semibold">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                {request.destination}
              </p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-control bg-field px-3 py-3">
                <p className="text-xs text-ink-muted">Date</p>
                <p className="mt-1 text-sm font-semibold">{formatTripDate(request.date)}</p>
              </div>
              <div className="rounded-control bg-field px-3 py-3">
                <p className="text-xs text-ink-muted">Departure</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  <Clock3 className="size-3.5 text-primary" aria-hidden />
                  {formatTripTime(request.departure)}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-ink-muted">
              {request.seats} {request.seats === 1 ? 'seat' : 'seats'} · ±{request.flexibility} min flexibility
            </p>
          </section>

          {status === 'no_matches' && (
            <section className="rounded-card bg-primary-soft p-4">
              <p className="font-semibold text-primary">Still looking</p>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                The search stays active until it expires. You can keep looking, change the journey, or browse partners yourself.
              </p>
            </section>
          )}

          {(status === 'error' || error) && (
            <p role="alert" className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">
              {error ?? statusLabel}
            </p>
          )}

          <div className="flex flex-col gap-2">
            {canContinue && search && (
              <Button
                withArrow
                onClick={() => {
                  matchingService
                    .continueSearch(search.id)
                    .then(setSearch)
                    .catch((caught) => setError(toApiError(caught).message));
                }}
              >
                Continue Searching
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate(paths.appPartners)}>
              Browse Partners
            </Button>
            <Button variant="secondary" onClick={() => navigate(paths.appRequest)}>
              Change search preferences
            </Button>
            {canCancel && search && (
              <Button
                variant="text"
                onClick={() => {
                  matchingService
                    .cancelSearch(search.id)
                    .then(setSearch)
                    .catch((caught) => setError(toApiError(caught).message));
                }}
              >
                Cancel search
              </Button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
