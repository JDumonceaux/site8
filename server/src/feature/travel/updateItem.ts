import { PlaceInputSchema } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import {
	badRequest,
	conflict,
	internalError,
	notFound,
	ok,
} from "../../lib/http/ResponseHelper.js";
import { getTravelService } from "../../utils/ServiceFactory.js";
import { describePlaceIssues, parsePlaceId } from "./placeEdits.js";

/**
 * Handles PUT /api/travel/:id: applies the edited fields to a place.
 * Fields not sent, including images and urls, keep their stored values.
 */
export const updateItem = async (
	req: Request,
	res: Response<boolean | { error: string }>,
): Promise<void> => {
	try {
		const id = parsePlaceId(req.params.id);

		if (id === undefined) {
			badRequest(res, "Invalid place ID");
			return;
		}

		const result = v.safeParse(PlaceInputSchema, req.body);

		if (!result.success) {
			badRequest(res, describePlaceIssues(result.issues));
			return;
		}

		const outcome = await getTravelService().updateItem(id, result.output);

		if (outcome === "done") {
			ok(res, true, "Travel:updateItem");
		} else if (outcome === "duplicate-id") {
			conflict(
				res,
				`Place ${String(id)} cannot be changed: more than one place has this id`,
			);
		} else {
			notFound(res, `Place ${String(id)} not found`);
		}
	} catch (error) {
		internalError(res, "Travel:updateItem", error);
	}
};
