import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Places } from "@types";

// Create the travel query hook using the factory
const useTravelQuery = createQueryHook<Places>({
	endpoint: ServiceUrl.ENDPOINT_TRAVEL,
	queryKey: ["travel"],
});

type UseTravelResult = {
	data: Places | undefined;
	error: unknown;
	isError: boolean;
	isLoading: boolean;
	refetch: () => void;
};

const useTravel = (): UseTravelResult => {
	const query = useTravelQuery();

	return {
		data: query.data,
		error: query.error,
		// Not isError: a failed refresh keeps what is already loaded.
		isError: query.isLoadingError,
		isLoading: query.isLoading,
		refetch: () => {
			void query.refetch();
		},
	};
};

export default useTravel;
