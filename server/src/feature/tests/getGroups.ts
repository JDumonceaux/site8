import type { TestGroupsResponse } from "@site8/shared";

import { createGetHandler } from "../../lib/http/genericHandlers.js";
import { getTestsGroupsService } from "../../utils/ServiceFactory.js";

export const getGroups = createGetHandler<TestGroupsResponse>({
	errorResponse: { groups: [] },
	getData: async () => getTestsGroupsService().getItems(),
	handlerName: "Tests:getGroups",
});
