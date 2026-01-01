import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { runWithErrorHandling, runWithErrorHandlingSync } from './errorHandler';

/**
 * Hook that wraps useEffect with automatic error handling
 */
export function useEffectWithErrorHandling(
  effect: () => void | Promise<void> | (() => void | undefined),
  deps?: React.DependencyList,
) {
  useEffect(() => {
    const wrappedEffect = async () => {
      const cleanup = await runWithErrorHandling(effect);
      return cleanup;
    };

    const cleanupPromise = wrappedEffect();

    // Return cleanup function that handles async cleanup
    return () => {
      cleanupPromise.then((cleanup) => {
        if (typeof cleanup === 'function') {
          cleanup();
        }
      });
    };
  }, deps);
}

/**
 * Hook that wraps async functions with error handling
 */
export function useAsyncCallback<T extends any[], R>(
  callback: (...args: T) => Promise<R>,
  deps: React.DependencyList,
) {
  return useCallback(
    (...args: T) => runWithErrorHandling(() => callback(...args)),
    deps,
  );
}

/**
 * Hook that wraps sync functions with error handling
 */
export function useSyncCallback<T extends any[], R>(
  callback: (...args: T) => R,
  deps: React.DependencyList,
) {
  return useCallback(
    (...args: T) => runWithErrorHandlingSync(() => callback(...args)),
    deps,
  );
}

/**
 * Hook for handling async operations with loading state
 */
export function useAsyncOperation<T>() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<T | undefined>();
  const [error, setError] = useState<Error | undefined>();

  const execute = useCallback(async (operation: () => Promise<T>) => {
    setLoading(true);
    setError(undefined);

    const result = await runWithErrorHandling(operation);

    if (result !== undefined) {
      setData(result);
    } else {
      // Error was handled by runWithErrorHandling, but we can track it locally too
      setError(new Error('Operation failed'));
    }

    setLoading(false);
    return result;
  }, []);

  return { loading, data, error, execute };
}

/**
 * HOC (High-Level Component) that wraps event handlers with error handling
 */
export function withErrorHandling<P extends Record<string, any>>(
  Component: React.ComponentType<P>,
) {
  return function WrappedComponent(props: P) {
    const wrappedProps = { ...props } as any;

    // Wrap all function props that look like event handlers
    Object.keys(props).forEach((key) => {
      if (key.startsWith('on') && typeof props[key] === 'function') {
        const originalHandler = props[key];
        wrappedProps[key] = (...args: any[]) => {
          return runWithErrorHandlingSync(() => originalHandler(...args));
        };
      }
    });

    return React.createElement(Component, wrappedProps as P);
  };
}

/**
 * Custom hook for creating error-safe event handlers
 */
export function useErrorSafeHandlers<
  T extends Record<string, (...args: any[]) => any>,
>(handlers: T): T {
  return useMemo(() => {
    const wrappedHandlers: any = {};

    Object.keys(handlers).forEach((key) => {
      const handler = handlers[key];
      if (typeof handler === 'function') {
        wrappedHandlers[key] = (...args: any[]) => {
          // Check if it's an async function
          const result = handler(...args);
          if (result && typeof result.then === 'function') {
            return runWithErrorHandling(() => result);
          } else {
            return runWithErrorHandlingSync(() => result);
          }
        };
      }
    });

    return wrappedHandlers as T;
  }, [handlers]);
}
