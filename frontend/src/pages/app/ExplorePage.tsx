import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PartnerCard } from '@/components/matching/PartnerCard';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/context/AuthContext';
import { paths } from '@/routes/paths';
import { discoveryService } from '@/services/discoveryService';
import { matchingService } from '@/services/matchingService';
import { toApiError } from '@/services/ApiError';
import type { TravelRequestDraft } from '@/types/discovery';
import { draftFromSavedRequest, type PartnerCandidate } from '@/types/matching';

export default function ExplorePage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const [request, setRequest] = useState<TravelRequestDraft | null>(null);
  const [ready, setReady] = useState(false);
  const query = params.get('q') ?? '';
  const destination = params.get('destination') ?? '';
  const community = params.get('community') === 'university' ? 'verified' : '';
  const date = params.get('date') ?? '';
  const transport = params.get('transport') ?? '';
  const [partners, setPartners] = useState<PartnerCandidate[]>([]);
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const prepare = async () => {
      try {
        const local = discoveryService.getTravelRequest();
        const remote = await matchingService.getMyTravelRequest();
        const next = remote ? draftFromSavedRequest(remote) : local;
        if (!cancelled) setRequest(next);
        if (user && next && !remote) await matchingService.createTravelRequest(user, next);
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
      return;
    }
    setLoading(true);
    matchingService
      .browse({
        query,
        destination,
        date,
        departure: '',
        pickup: '',
        community,
        seats: '',
        transport,
        sort: 'compatibility',
      })
      .then(setPartners)
      .catch((caught) => setError(toApiError(caught).message))
      .finally(() => setLoading(false));
  }, [community, date, destination, query, ready, request, transport]);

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

      {!ready || loading ? (
        <p className="text-sm text-ink-muted">Looking for travel requests…</p>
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
