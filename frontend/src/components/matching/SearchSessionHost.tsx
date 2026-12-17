import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { paths } from '@/routes/paths';
import { isSearchRunning, matchingService } from '@/services/matchingService';
import type { MatchSearch } from '@/types/matching';
import { cn } from '@/utils/cn';

const SEARCH_KEY = 'rwm.activeSearchId';

const isVisibleSearch = (search: MatchSearch | null) =>
  Boolean(search && search.status !== 'cancelled' && search.status !== 'expired' && search.status !== 'error');

export function SearchSessionHost() {
  const location = useLocation();
  const navigate = useNavigate();
  const [search, setSearch] = useState<MatchSearch | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const current = await matchingService.getCurrentSearch();
        if (cancelled) return;
        setSearch(current);
        if (current && isVisibleSearch(current)) sessionStorage.setItem(SEARCH_KEY, current.id);
        else sessionStorage.removeItem(SEARCH_KEY);
      } catch {
        if (!cancelled) setSearch(null);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  useEffect(() => {
    if (!search || (!isSearchRunning(search.status) && search.status !== 'no_matches')) return;
    const timer = window.setInterval(() => {
      matchingService
        .getSearch(search.id)
        .then((next) => {
          setSearch(next);
          if (!isVisibleSearch(next)) sessionStorage.removeItem(SEARCH_KEY);
        })
        .catch(() => undefined);
    }, 900);
    return () => window.clearInterval(timer);
  }, [search?.id, search?.status]);

  if (!isVisibleSearch(search) || location.pathname === paths.appFind) return null;

  const running = search ? isSearchRunning(search.status) || search.status === 'no_matches' : false;
  const found = search?.status === 'match_found';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[5.25rem] z-40 flex justify-center px-3 lg:bottom-6">
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-full border border-line bg-surface px-3 py-2 shadow-lg">
        <span
          className={cn(
            'flex size-9 shrink-0 items-center justify-center rounded-full',
            found ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary',
          )}
        >
          <Search className={cn('size-4', running && 'animate-pulse')} aria-hidden />
        </span>
        <button type="button" className="min-w-0 flex-1 text-left" onClick={() => navigate(paths.appFind)}>
          <p className="truncate text-sm font-semibold text-ink">
            {found ? 'Partner found' : running ? 'Finding a partner' : search?.message}
          </p>
          <p className="truncate text-xs text-ink-muted">
            {found ? 'Tap to review the match' : 'Search is still running. Tap to open.'}
          </p>
        </button>
        {search ? (
          <button
            type="button"
            aria-label="Cancel search"
            className="flex size-8 items-center justify-center rounded-full text-ink-muted hover:bg-field"
            onClick={() => {
              void matchingService.cancelSearch(search.id).then((next) => {
                setSearch(next);
                sessionStorage.removeItem(SEARCH_KEY);
              });
            }}
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );
}
