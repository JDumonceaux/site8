import { PlaceInputSchema } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import {
	badRequest,
	created,
	internalError,
} from "../../lib/http/ResponseHelper.js";
import { getTravelService } from "../../utils/ServiceFactory.js";
import { describePlaceIssues } from "./placeEdits.js";

/**
 * Handles POST /api/travel: creates a place from the edited fields.
 */
export const addItem = async (
	req: Request,
	res: Response<{ id: number } | { error: string }>,
): Promise<void> => {
	try {
		const result = v.safeParse(PlaceInputSchema, req.body);

		if (!result.success) {
			badRequest(res, describePlaceIssues(result.issues));
			return;
		}

		if (result.output.name == null) {
			badRequest(res, "Invalid place: name is required");
			return;
		}

		const id = await getTravelService().addItem(result.output);
		created(res, "/api/travel", id, { id });
	} catch (error) {
		internalError(res, "Travel:addItem", error);
	}
};
