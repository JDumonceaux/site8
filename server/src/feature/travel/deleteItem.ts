import type { Request, Response } from "express";

import {
	badRequest,
	conflict,
	internalError,
	notFound,
	ok,
} from "../../lib/http/ResponseHelper.js";
import { getTravelService } from "../../utils/ServiceFactory.js";
import { parsePlaceId } from "./placeEdits.js";

/**
 * Handles DELETE /api/travel/:id.
 */
export const deleteItem = async (
	req: Request,
	res: Response<boolean | { error: string }>,
): Promise<void> => {
	try {
		const id = parsePlaceId(req.params.id);

		if (id === undefined) {
			badRequest(res, "Invalid place ID");
			return;
		}

		const outcome = await getTravelService().deleteItem(id);

		if (outcome === "done") {
			ok(res, true, "Travel:deleteItem");
		} else if (outcome === "duplicate-id") {
			conflict(
				res,
				`Place ${String(id)} cannot be changed: more than one place has this id`,
			);
		} else {
			notFound(res, `Place ${String(id)} not found`);
		}
	} catch (error) {
		internalError(res, "Travel:deleteItem", error);
	}
};
