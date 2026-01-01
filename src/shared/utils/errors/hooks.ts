import { useCallback, useEffect, useState } from 'react';
import { runWithErrorHandling, runWithErrorHandlingSync } from './errorHandler';

/**
 * Hook that wraps async functions with error handling
 * Returns a function that can be called directly in event handlers
 */
export function useAsyncHandler<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const handler = useCallback(
    async (...args: T) => {
      setLoading(true);
      setError(null);

      const result = await runWithErrorHandling(() => fn(...args));

      setLoading(false);
      return result;
    },
    [fn],
  );

  return { handler, loading, error };
}

/**
 * Hook that wraps sync functions with error handling
 */
export function useSyncHandler<T extends any[], R>(fn: (...args: T) => R) {
  const [error, setError] = useState<Error | null>(null);

  const handler = useCallback(
    (...args: T) => {
      setError(null);
      return runWithErrorHandlingSync(() => fn(...args));
    },
    [fn],
  );

  return { handler, error };
}

/**
 * Hook for async effects with automatic error handling
 */
export function useAsyncEffect(
  effect: () => Promise<void | (() => void)>,
  deps?: React.DependencyList,
) {
  useEffect(() => {
    let cleanup: (() => void) | void;

    const runEffect = async () => {
      cleanup = await runWithErrorHandling(effect);
    };

    runEffect();

    return () => {
      if (cleanup) cleanup();
    };
  }, deps);
}

/**
 * Hook for data fetching with error handling
 */
export function useAsyncData<T>(
  fetcher: () => Promise<T>,
  deps?: React.DependencyList,
) {
  const [data, setData] = useState<T | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      const result = await runWithErrorHandling(fetcher);

      if (!cancelled) {
        setData(result);
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, deps);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    const result = await runWithErrorHandling(fetcher);
    setData(result);
    setLoading(false);

    return result;
  }, [fetcher]);

  return { data, loading, error, refetch };
}
