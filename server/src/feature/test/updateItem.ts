import { TestInputSchema } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import {
	badRequest,
	internalError,
	notFound,
	ok,
} from "../../lib/http/ResponseHelper.js";
import { Logger } from "../../utils/logger.js";
import { getTestService } from "../../utils/ServiceFactory.js";

/**
 * Handles PUT requests to update a single test item
 * Updates test name, comments, tags, and can move the item to a different group
 *
 * @param req - Express request containing itemId in params and updated data in body
 * @param res - Express response with boolean result on success or error object
 */
export const updateItem = async (
	req: Request,
	res: Response<boolean | { error: string }>,
): Promise<void> => {
	try {
		const itemId = Number(req.params.id);

		if (!Number.isSafeInteger(itemId)) {
			badRequest(res, "Invalid item ID");
			return;
		}

		Logger.info(
			`Test:updateItem: Processing update request for item ${itemId}`,
		);

		const { groupId, item } = (req.body ?? {}) as {
			readonly groupId?: unknown;
			readonly item?: unknown;
		};

		if (!groupId || typeof groupId !== "number") {
			badRequest(res, "Invalid request: groupId is required");
			return;
		}

		const parsedItem = v.safeParse(TestInputSchema, item);

		if (!parsedItem.success) {
			badRequest(res, `Invalid request: ${v.summarize(parsedItem.issues)}`);
			return;
		}

		const service = getTestService();
		const outcome = await service.updateItem(
			itemId,
			parsedItem.output,
			groupId,
		);

		if (outcome === "done") {
			Logger.info(`Test:updateItem: Successfully updated item ${itemId}`);
			ok(res, true, "Test: Update Item");
		} else if (outcome === "group-not-found") {
			badRequest(res, `Group ${groupId} not found`);
		} else {
			notFound(res, `Item ${itemId} not found`);
		}
	} catch (error) {
		internalError(res, "Test:updateItem", error);
	}
};
