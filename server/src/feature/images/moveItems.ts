import type { Request, Response } from "express";

import { badRequest, ok } from "../../lib/http/ResponseHelper.js";
import { getImagesApiService } from "../../utils/ServiceFactory.js";

type MoveItemsResponse = {
	readonly movedCount: number;
	readonly ok: boolean;
	/**
	Sources not moved because the target folder already has that file name
	*/
	readonly skippedSrcs: readonly string[];
};

export const moveItems = async (
	req: Request,
	res: Response<MoveItemsResponse | { error: string }>,
): Promise<void> => {
	type MoveItemsRequestBody = {
		readonly imageSrcs?: readonly string[];
		readonly targetFolder?: string;
	};
	const body = req.body as MoveItemsRequestBody;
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

	const service = getImagesApiService();
	const { movedCount, skippedSrcs } = await service.moveImagesToFolder(
		imageSrcs,
		targetFolder,
	);

	ok(res, { movedCount, ok: true, skippedSrcs }, "Images:moveItems");
};
