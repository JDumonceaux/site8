import type { ImageMoveInput, ImageMoveResponse } from "@site8/shared";
import type { Request, Response } from "express";

import { badRequest, ok } from "../../lib/http/ResponseHelper.js";
import { getImagesApiService } from "../../utils/ServiceFactory.js";
import { TARGET_FOLDER_NOT_FOUND } from "./imageUtils.js";

export const moveItems = async (
	req: Request,
	res: Response<ImageMoveResponse | { error: string }>,
): Promise<void> => {
	const body = req.body as Partial<ImageMoveInput>;
	const { imageSrcs } = body;

	if (!Array.isArray(imageSrcs) || imageSrcs.length === 0) {
		badRequest(res, "imageSrcs is required");
		return;
	}

	const targetFolder = body.targetFolder?.trim();

	if (!targetFolder) {
		badRequest(res, "targetFolder is required");
		return;
	}

	try {
		const { movedCount, skippedSrcs } =
			await getImagesApiService().moveImagesToFolder(imageSrcs, targetFolder);

		ok(res, { movedCount, ok: true, skippedSrcs }, "Images:moveItems");
	} catch (error) {
		if (error instanceof Error && error.message === TARGET_FOLDER_NOT_FOUND) {
			badRequest(res, TARGET_FOLDER_NOT_FOUND);
			return;
		}
		throw error;
	}
};
