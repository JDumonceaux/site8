import { apiClient } from "@lib/api";
import { ServiceUrl, USEQUERY_DEFAULT_OPTIONS } from "@lib/utils/constants";
import type { ImageFiles, MatchedFilter } from "@site8/shared";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";

type UseImagesParams = {
	readonly folder: string;
	readonly matchedFilter: MatchedFilter;
};

type UseImagesResult = {
	readonly data: ImageFiles | undefined;
	readonly error: unknown;
	readonly isError: boolean;
	readonly isLoading: boolean;
};

const useImages = ({
	folder,
	matchedFilter,
}: UseImagesParams): UseImagesResult => {
	const params = new URLSearchParams();
	params.set("matched", matchedFilter);
	if (folder) params.set("folder", folder);
	const endpoint = `${ServiceUrl.ENDPOINT_IMAGES}?${params.toString()}`;

	const query: UseQueryResult<ImageFiles, unknown> = useQuery({
		...USEQUERY_DEFAULT_OPTIONS,
		queryFn: async ({ signal }): Promise<ImageFiles> => {
			return apiClient.get<ImageFiles>(endpoint, { signal });
		},
		queryKey: ["images", endpoint],
	});

	return {
		data: query.data,
		error: query.error,
		// Not isError: a failed refresh keeps what is already loaded.
		isError: query.isLoadingError,
		isLoading: query.isLoading,
	};
};

export default useImages;
