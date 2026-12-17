import { Check, MapPin, Navigation, Search, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RadarSearch } from '@/components/matching/RadarSearch';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { BackButton } from '@/components/layout/BackButton';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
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
  const [shared, setShared] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState<string>();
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
        const saved = await matchingService.getMyTravelRequest();
        if (!cancelled) setShared(Boolean(saved?.shared));
        const current = await matchingService.getCurrentSearch();
        const next =
          current && current.status !== 'cancelled' && current.status !== 'expired' && current.status !== 'error'
            ? current
            : await matchingService.startSearch(user);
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
      <div className="grid gap-3 lg:h-full lg:grid-cols-[minmax(0,2.2fr)_minmax(16.5rem,1fr)] lg:overflow-hidden">
        <div className="flex min-h-0 flex-col gap-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-[18rem] w-full rounded-card lg:h-full lg:min-h-[16rem]" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="rounded-card bg-surface p-3 shadow-sm">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-3 w-full" />
            <Skeleton className="mt-2 h-3 w-2/3" />
            <Skeleton className="mt-4 h-9 w-full" />
          </div>
          <div className="rounded-card bg-surface p-3 shadow-sm">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="mt-3 h-12 w-full" />
            <Skeleton className="mt-2 h-12 w-full" />
          </div>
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
  const matched = status === 'match_found' && candidates.length > 0;

  const toggleShare = () => {
    setSharing(true);
    setError(undefined);
    void matchingService
      .shareTravelRequest(!shared)
      .then((saved) => {
        setShared(Boolean(saved.shared));
        setShareNote(
          saved.shared
            ? 'Request shared. Browsers going to the same location can see it.'
            : 'Request is no longer visible in Browse Partners.',
        );
      })
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setSharing(false));
  };

  return (
    <div className="flex flex-col gap-3 lg:h-full lg:overflow-hidden">
      <div className="rise-in flex shrink-0 items-start gap-3">
        <BackButton onClick={() => navigate(paths.app)} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">Automatic matching</p>
          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">Find a Partner</h1>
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
          <p className="mt-1 max-w-2xl text-sm text-ink-muted">{statusLabel}</p>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,2.2fr)_minmax(16.5rem,1fr)] lg:overflow-hidden">
        <div className="flex min-h-0 min-w-0 flex-col">
          <RadarSearch
            className="min-h-[18rem] flex-1 lg:min-h-0"
            status={status}
            radiusKm={search?.radiusKm ?? 2}
            pickup={request.pickup}
            destination={request.destination}
            candidates={candidates}
          />
        </div>

        <aside className="flex min-h-0 min-w-0 flex-col gap-2 lg:h-full lg:overflow-hidden">
          <div className="flex min-h-0 flex-1 flex-col gap-2 lg:overflow-y-auto">
            <section className="rise-in rounded-card bg-surface p-3 shadow-sm">
              <div className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                  {status === 'match_found' ? <Users className="size-4" aria-hidden /> : <Search className="size-4" aria-hidden />}
                </span>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold">{headlineFor(status, candidates.length)}</h2>
                  <p className="mt-0.5 text-xs text-ink-muted">{statusLabel}</p>
                </div>
              </div>

              <ol className="mt-2.5 grid grid-cols-4 gap-2">
                {stages.map((stage, index) => {
                  const complete = activeStage > index || status === 'match_found';
                  const current = activeStage === index && searching;
                  return (
                    <li key={stage.id} className="text-center">
                      <span
                        className={cn(
                          'mx-auto flex size-7 items-center justify-center rounded-full text-xs font-semibold',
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

            <section className="rise-in rounded-card bg-surface p-3 shadow-sm" style={{ animationDelay: '60ms' }}>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">Your journey</p>
              <div className="mt-2 rounded-control bg-field px-3 py-2">
                <p className="flex items-start gap-2 text-sm font-semibold">
                  <Navigation className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span className="truncate">{request.pickup}</span>
                </p>
                <p className="mt-1 flex items-start gap-2 text-sm font-semibold">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <span className="truncate">{request.destination}</span>
                </p>
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {formatTripDate(request.date)} · {formatTripTime(request.departure)} · {request.seats}{' '}
                {request.seats === 1 ? 'seat' : 'seats'} · ±{request.flexibility} min
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                {shared
                  ? `Your request is shared. People browsing ${request.destination} can find you.`
                  : 'Share this request so people browsing the same location can find you.'}
              </p>
              {shareNote ? <p className="mt-1 text-xs font-medium text-primary">{shareNote}</p> : null}
              <Button className="mt-3 h-10 text-sm" loading={sharing} onClick={toggleShare}>
                {shared ? 'Stop sharing request' : 'Share request'}
              </Button>
            </section>

            {matched ? (
              <section>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold">Compatible partners</h2>
                  <p className="text-xs text-ink-muted">
                    {candidates.length} {candidates.length === 1 ? 'student' : 'students'}
                  </p>
                </div>
                <div className="grid gap-2">
                  {candidates.map((partner) => (
                    <PartnerCard key={partner.requestId} partner={partner} compact />
                  ))}
                </div>
              </section>
            ) : null}

            {status === 'no_matches' && (
              <section className="rounded-card bg-primary-soft px-3 py-2">
                <p className="text-xs leading-relaxed text-ink-muted">
                  <span className="font-semibold text-primary">Still looking. </span>
                  The search stays active until it expires.
                </p>
              </section>
            )}

            {(status === 'error' || error) && (
              <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">
                {error ?? statusLabel}
              </p>
            )}
          </div>

          <div className="shrink-0 rounded-card bg-surface p-2 shadow-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-ink-muted">Search actions</p>
            <div className="grid gap-2">
              {canContinue && search && (
                <Button
                  className="h-10 text-sm"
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
              <Button className="h-10 text-sm" loading={sharing} onClick={toggleShare}>
                {shared ? 'Stop sharing request' : 'Share request'}
              </Button>
              <Button className="h-10 text-sm" variant="secondary" onClick={() => navigate(paths.appPartners)}>
                Browse Partners
              </Button>
              <Button className="h-10 text-sm" variant="secondary" onClick={() => navigate(paths.appRequest)}>
                Change search preferences
              </Button>
              {canCancel && search && (
                <Button
                  className="h-9 text-sm"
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
          </div>
        </aside>
      </div>
    </div>
  );
}
