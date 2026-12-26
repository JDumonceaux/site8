import type { ImageDeleteResponse } from "@site8/shared";
import type { Request, Response } from "express";

import { badRequest, ok } from "../../lib/http/ResponseHelper.js";
import { getImageService } from "../../utils/ServiceFactory.js";
import { parseImageSrc } from "../images/imageUtils.js";

export const deleteItem = async (
	req: Request,
	res: Response<ImageDeleteResponse | { error: string }>,
): Promise<void> => {
	const source =
		typeof req.query.src === "string" ? req.query.src.trim() : undefined;

	if (!source) {
		badRequest(res, "src is required");
		return;
	}

	if (!parseImageSrc(source)) {
		badRequest(res, "src must be a path inside /images/");
		return;
	}

	const service = getImageService();
	const result = await service.deleteItem(source);

	ok(
		res,
		{
			deletedFile: result.deletedFile,
			ok: true,
			removedEntries: result.removedEntries,
		},
		"Images:deleteItem",
	);
};
