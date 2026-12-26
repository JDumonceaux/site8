import { apiClient } from "@lib/api";
import { ServiceUrl, USEQUERY_DEFAULT_OPTIONS } from "@lib/utils/constants";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import type { Page } from "@types";

/**
 * Fetches a generic page by ID, name or "parent/name", with support for cancellation.
 */
const fetchGenericPage = async (
	id: string,
	signal: AbortSignal,
): Promise<Page> => {
	// Encode each segment, to prevent accidental URL injection.
	const path = id.split("/").map(encodeURIComponent).join("/");
	const url = `${ServiceUrl.ENDPOINT_GENERIC}/${path}`;
	return apiClient.get<Page>(url, { signal });
};

/**
 * Hook to load a generic page by ID.
 * Only runs when `id` is truthy, and automatically cancels on unmount or key change.
 */
const useGenericPage = (id: string): UseQueryResult<Page, unknown> => {
	const query: UseQueryResult<Page, unknown> = useQuery({
		enabled: Boolean(id),
		queryFn: async ({ signal }) => fetchGenericPage(id, signal),
		queryKey: ["generic-page", id],
		...USEQUERY_DEFAULT_OPTIONS,
	});

	return query;
};

export default useGenericPage;
