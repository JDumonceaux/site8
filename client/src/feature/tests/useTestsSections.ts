import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Collection, TestsSection } from "@site8/shared";

const useTestsSections = createQueryHook<Collection<TestsSection>>({
	endpoint: ServiceUrl.ENDPOINT_TESTS_SECTIONS,
	queryKey: ["tests", "sections"],
});

export default useTestsSections;
