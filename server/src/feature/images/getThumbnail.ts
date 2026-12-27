import type { Request, Response } from "express";

import { doesPathExist } from "../../lib/filesystem/doesPathExist.js";
import FilePath from "../../lib/filesystem/FilePath.js";
import {
	badRequest,
	notFound,
	unprocessable,
} from "../../lib/http/ResponseHelper.js";
import { Logger } from "../../utils/logger.js";
import { getThumbnailService } from "../../utils/ServiceFactory.js";
import {
	IMAGE_FILE_NOT_FOUND,
	isDisplayableImage,
	parseImageSrc,
	resolveSafeImagePath,
} from "./imageUtils.js";

/**
Sends a small version of the image named by the "src" query value.
*/
export const getThumbnail = async (
	req: Request,
	res: Response<{ error: string }>,
): Promise<void> => {
	const { src } = req.query;
	const parsed = typeof src === "string" ? parseImageSrc(src) : null;
	const imagePath = parsed && resolveSafeImagePath(parsed.relativePath);

	if (!imagePath || !isDisplayableImage(parsed.fileName)) {
		badRequest(res, "src must be the path of an image");
		return;
	}
	if (!(await doesPathExist(imagePath))) {
		notFound(res, IMAGE_FILE_NOT_FOUND);
		return;
	}

	let fileName: string;
	try {
		fileName = await getThumbnailService().getThumbnailFile(imagePath);
	} catch (error) {
		Logger.warn(
			`Images:getThumbnail: ${parsed.relativePath}: ${String(error)}`,
		);
		unprocessable(res, "Unable to make a small version");
		return;
	}

	// The browser asks again each time, and gets 304 unless the image changed.
	res.setHeader("Cache-Control", "no-cache");
	res.setHeader("ETag", `"${fileName}"`);
	res.sendFile(fileName, {
		cacheControl: false,
		lastModified: false,
		root: FilePath.getThumbnailDirAbsolute(),
	});
};
