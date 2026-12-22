import { useCallback } from 'react';
import { ErrorBoundary } from 'react-error-boundary';

import MainErrorFallback from '@common/error-boundary/FeatureErrorFallback';
import { logError } from '@lib/utils/errorHandler';
import Snackbar from '@common/snackbar/Snackbar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import ReduxProvider from './ReduxProvider';

type AppProviderProps = {
  children: React.ReactNode;
};

// Type guard to check if error has a status property
const isClientError = (
  errorValue: unknown,
): errorValue is { status: number } => {
  if (typeof errorValue !== 'object' || errorValue === null) return false;
  const maybeStatus = (errorValue as Record<string, unknown>)['status'];
  return typeof maybeStatus === 'number';
};

/**
 * Singleton QueryClient — created outside the component to guarantee a stable
 * reference across re-renders and React StrictMode double-invocations.
 */
const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      // Optimistic updates network mode
      networkMode: 'online',
      onError: (error) => {
        logError(error, { context: 'mutation' });
      },
      // Retry mutations once on network errors
      retry: 1,
    },
    queries: {
      // Cache time: how long inactive data stays in cache (10 minutes)
      gcTime: 10 * 60 * 1000,
      // Network mode: fail fast on network errors
      networkMode: 'online',
      // Don't refetch on reconnect by default
      refetchOnReconnect: false,
      // Refetch on window focus for better UX
      refetchOnWindowFocus: true,
      // Don't retry HTTP errors — they are deterministic; only retry network faults
      retry: (failureCount, error: unknown) => {
        if (isClientError(error)) return false;
        return failureCount < 3;
      },
      // Longer retry delay for better UX
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30_000),
      // Stale time: how long data stays fresh (5 minutes)
      staleTime: 5 * 60 * 1000,
    },
  },
});

/**
 * Main application provider that wraps the app with all necessary context providers.
 * Includes error boundaries, loading states, React Query, and Redux setup.
 */
const AppProvider = ({ children }: AppProviderProps) => {
  const handleError = useCallback(
    (error: unknown, errorInfo: { componentStack?: null | string }) => {
      logError(error, {
        componentName: 'AppProvider',
        componentStack: errorInfo.componentStack,
      });
    },
    [],
  );

  const handleReset = useCallback(() => {
    // Optional: Clear any application state on error reset
    // This could include clearing localStorage, resetting Redux, etc.
    globalThis.location.reload();
  }, []);

  return (
    <ErrorBoundary
      FallbackComponent={MainErrorFallback}
      onError={handleError}
      onReset={handleReset}
    >
      <ReduxProvider>
        <QueryClientProvider client={queryClient}>
          {children}
          <Snackbar />
          {import.meta.env.DEV ? (
            <ReactQueryDevtools buttonPosition="bottom-left" />
          ) : null}
        </QueryClientProvider>
      </ReduxProvider>
    </ErrorBoundary>
  );
};

export default AppProvider;
