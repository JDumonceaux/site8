import { ImageMoveInputSchema, type ImageMoveResponse } from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import { badRequest, ok } from "../../lib/http/ResponseHelper.js";
import { getImagesApiService } from "../../utils/ServiceFactory.js";
import { TARGET_FOLDER_NOT_FOUND } from "./imageUtils.js";

export const moveItems = async (
	req: Request,
	res: Response<ImageMoveResponse | { error: string }>,
): Promise<void> => {
	const input = v.safeParse(ImageMoveInputSchema, req.body);

	if (!input.success) {
		badRequest(res, input.issues.map((issue) => issue.message).join(" "));
		return;
	}

	const { imageSrcs, targetFolder } = input.output;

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
