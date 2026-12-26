import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Collection, Test } from "@site8/shared";

const useTestsList = createQueryHook<Collection<Test>>({
	endpoint: ServiceUrl.ENDPOINT_TESTS,
	queryKey: ["tests", "list"],
});

export default useTestsList;
