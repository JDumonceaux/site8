import { createGetHandler } from "../../lib/http/genericHandlers.js";
import { getTestsGroupsService } from "../../utils/ServiceFactory.js";
import type { TestGroupsResponse } from "./TestsGroupsService.js";

export const getGroups = createGetHandler<TestGroupsResponse>({
	errorResponse: { groups: [] },
	getData: async () => getTestsGroupsService().getItems(),
	handlerName: "Tests:getGroups",
	return204OnEmpty: false,
});
