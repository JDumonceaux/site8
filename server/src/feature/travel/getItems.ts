import type { Places } from "@site8/shared";

import { createGetHandler } from "../../lib/http/genericHandlers.js";
import { getTravelService } from "../../utils/ServiceFactory.js";

/**
 * Retrieves all travel destinations with enriched image data
 */
export const getItems = createGetHandler<Places>({
	errorResponse: {
		items: [],
		metadata: { title: "Travel" },
	},
	getData: async () => getTravelService().getPlacesWithImages(),
	getItemCount: (data) => data.items?.length ?? 0,
	handlerName: "getItems",
});
