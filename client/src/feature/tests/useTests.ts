import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Tests } from "@types";

// Create the tests query hook using the factory
const useTests = createQueryHook<Tests>({
	endpoint: ServiceUrl.ENDPOINT_TESTS_SORTED,
	queryKey: ["tests"],
});

export default useTests;
