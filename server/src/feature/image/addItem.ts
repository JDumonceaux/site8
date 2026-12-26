import { ImageAddInputSchema } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import { badRequest, ok } from "../../lib/http/ResponseHelper.js";
import { getImageService } from "../../utils/ServiceFactory.js";

export const addItem = async (
	req: Request,
	res: Response<{ id: number } | { error: string }>,
): Promise<void> => {
	const input = v.safeParse(ImageAddInputSchema, req.body);

	if (!input.success) {
		badRequest(res, input.issues.map((issue) => issue.message).join(" "));
		return;
	}

	const added = await getImageService().addItem(input.output.entry);

	ok(res, { id: added.id }, "Images:addItem");
};
