import { useCallback, useState } from 'react';
import { type ApiError, toApiError } from '@/services/ApiError';

export type ActionResult<T> = { ok: true; data: T } | { ok: false };

/**
 * Wraps an async function with loading and error state.
 * `run` reports success explicitly so void actions are not mistaken for failures.
 */
export function useAsyncAction<Args extends unknown[], Result>(action: (...args: Args) => Promise<Result>) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  const run = async (...args: Args): Promise<ActionResult<Result>> => {
    setLoading(true);
    setError(null);
    try {
      return { ok: true, data: await action(...args) };
    } catch (caught) {
      setError(toApiError(caught));
      return { ok: false };
    } finally {
      setLoading(false);
    }
  };

  const clearError = useCallback(() => setError(null), []);

  return { run, loading, error, clearError };
}
