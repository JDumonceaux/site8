import {
	TestCodeSchema,
	type TestFileItem,
	TestInputSchema,
} from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import { applyFieldChanges } from "../../lib/applyFieldChanges.js";
import {
	badRequest,
	internalError,
	ok,
} from "../../lib/http/ResponseHelper.js";
import { Logger } from "../../utils/logger.js";
import { getTestService } from "../../utils/ServiceFactory.js";

// A new test's code blocks come from the edit dialog, which always gives ids.
const NewTestSchema = v.object({
	...TestInputSchema.entries,
	code: v.nullish(v.array(TestCodeSchema)),
});

/**
 * Handles POST requests to add a new test item
 *
 * @param req - Express request containing item data and groupId in body
 * @param res - Express response with new item ID or error object
 */
export const addItem = async (
	req: Request,
	res: Response<{ id: number } | { error: string }>,
): Promise<void> => {
	try {
		Logger.info("Test:addItem: Processing add request");

		const { groupId, item } = (req.body ?? {}) as {
			readonly groupId?: unknown;
			readonly item?: unknown;
		};

		if (!groupId || typeof groupId !== "number") {
			badRequest(res, "Invalid request: groupId is required");
			return;
		}

		const result = v.safeParse(NewTestSchema, item);
		if (!result.success) {
			badRequest(res, `Invalid test: ${v.summarize(result.issues)}`);
			return;
		}

		if (result.output.name == null) {
			badRequest(res, "Invalid request: item name is required");
			return;
		}

		// Only known fields are saved; empty ones are left out.
		const itemData = applyFieldChanges<Omit<TestFileItem, "groupId" | "id">>(
			{ name: "" },
			result.output,
		);

		const service = getTestService();
		const newId = await service.addItem(itemData, groupId);

		if (newId === "group-not-found") {
			badRequest(res, `Group ${groupId} not found`);
			return;
		}

		Logger.info(`Test:addItem: Successfully added item ${newId}`);
		ok(res, { id: newId }, "Test: Add Item");
	} catch (error) {
		internalError(res, "Test:addItem", error);
	}
};
