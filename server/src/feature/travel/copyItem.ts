import { PlaceInputSchema } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import {
	badRequest,
	conflict,
	created,
	internalError,
	notFound,
} from "../../lib/http/ResponseHelper.js";
import { getTravelService } from "../../utils/ServiceFactory.js";
import { describePlaceIssues, parsePlaceId } from "./placeEdits.js";

/**
 * Handles POST /api/travel/:id/copy: copies the stored place, with its
 * images and urls, under a new id, with the edited fields sent applied to it.
 */
export const copyItem = async (
	req: Request,
	res: Response<{ id: number } | { error: string }>,
): Promise<void> => {
	try {
		const sourceId = parsePlaceId(req.params.id);

		if (sourceId === undefined) {
			badRequest(res, "Invalid place ID");
			return;
		}

		const result = v.safeParse(PlaceInputSchema, req.body);

		if (!result.success) {
			badRequest(res, describePlaceIssues(result.issues));
			return;
		}

		const outcome = await getTravelService().copyItem(sourceId, result.output);

		if (outcome === "duplicate-id") {
			conflict(
				res,
				`Place ${String(sourceId)} cannot be copied: more than one place has this id`,
			);
		} else if (outcome === "not-found") {
			notFound(res, `Place ${String(sourceId)} not found`);
		} else {
			created(res, "/api/travel", outcome, { id: outcome });
		}
	} catch (error) {
		internalError(res, "Travel:copyItem", error);
	}
};
