import { apiClient } from "@lib/api";
import { USEQUERY_DEFAULT_OPTIONS } from "@lib/utils/constants";
import {
	type UseQueryOptions,
	type UseQueryResult,
	useQuery,
} from "@tanstack/react-query";

/**
 * Configuration for creating a query hook
 */
type QueryHookConfig<TData> = {
	/**
	 * The endpoint URL to fetch from
	 */
	endpoint: string;
	/**
	 * The query key for caching
	 */
	queryKey: readonly string[];
	/**
	 * Optional additional query options to override defaults
	 */
	queryOptions?: Partial<Omit<UseQueryOptions<TData>, "queryFn" | "queryKey">>;
};

/**
 * Factory function to create consistent React Query hooks
 * Eliminates duplication across useMenu, useTravel, usePhotos, etc.
 *
 * @example
 * ```ts
 * const useMenu = createQueryHook<Menu>({
 *   endpoint: ServiceUrl.ENDPOINT_MENUS,
 *   queryKey: ['menu'],
 * });
 * ```
 */
export const createQueryHook = <TData>({
	endpoint,
	queryKey,
	queryOptions,
}: QueryHookConfig<TData>) => {
	return (): UseQueryResult<TData> => {
		const fetchData = async ({
			signal,
		}: {
			signal: AbortSignal;
		}): Promise<TData> => {
			return apiClient.get<TData>(endpoint, { signal });
		};

		return useQuery<TData>({
			queryFn: fetchData,
			queryKey,
			...USEQUERY_DEFAULT_OPTIONS,
			...queryOptions,
		});
	};
};
