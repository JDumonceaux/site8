import { logError } from "@lib/utils/errorHandler";
import { QueryClient } from "@tanstack/react-query";

// Type guard to check if error has a status property
const isClientError = (
	errorValue: unknown,
): errorValue is { status: number } => {
	if (typeof errorValue !== "object" || errorValue === null) return false;
	const maybeStatus = (errorValue as Record<string, unknown>).status;
	return typeof maybeStatus === "number";
};

export const createQueryClient = (): QueryClient =>
	new QueryClient({
		defaultOptions: {
			mutations: {
				// Optimistic updates network mode
				networkMode: "online",
				onError: (error) => {
					logError(error, { context: "mutation" });
				},
				// Never retry here: a retried save can create a duplicate. apiClient
				// already resends requests that are safe to send twice.
				retry: 0,
			},
			queries: {
				// Cache time: how long inactive data stays in cache (10 minutes)
				gcTime: 10 * 60 * 1000,
				// Network mode: fail fast on network errors
				networkMode: "online",
				// Don't refetch on reconnect by default
				refetchOnReconnect: false,
				// Refetch on window focus for better UX
				refetchOnWindowFocus: true,
				// Don't retry HTTP errors — they are deterministic; only retry network faults
				retry: (failureCount, error: unknown) => {
					return isClientError(error) ? false : failureCount < 3;
				},
				// Longer retry delay for better UX
				retryDelay: (attemptIndex) =>
					Math.min(1000 * 2 ** attemptIndex, 30_000),
				// Stale time: how long data stays fresh (5 minutes)
				staleTime: 5 * 60 * 1000,
			},
		},
	});
