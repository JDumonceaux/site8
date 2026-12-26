import {
	ImageUpdateInputSchema,
	type ImageUpdateResponse,
} from "@site8/shared";
import type { Request, Response } from "express";
import * as v from "valibot";

import {
	badRequest,
	conflict,
	notFound,
	ok,
} from "../../lib/http/ResponseHelper.js";
import { getImageService } from "../../utils/ServiceFactory.js";
import {
	IMAGE_FILE_NOT_FOUND,
	INVALID_FILE_NAME_CHARACTERS,
	TARGET_FOLDER_NOT_FOUND,
} from "../images/imageUtils.js";

const isConflictMessage = (message: string): boolean =>
	message === "File name already exists" ||
	message.startsWith("Several image records share the file name");

const BAD_REQUEST_MESSAGES = new Set([
	"File extension cannot be changed",
	"File name cannot contain /, \\ or ..",
	"File name must be at least 3 characters",
	INVALID_FILE_NAME_CHARACTERS,
	TARGET_FOLDER_NOT_FOUND,
]);

export const updateItem = async (
	req: Request,
	res: Response<ImageUpdateResponse | { error: string }>,
): Promise<void> => {
	const input = v.safeParse(ImageUpdateInputSchema, req.body);

	if (!input.success) {
		badRequest(res, input.issues.map((issue) => issue.message).join(" "));
		return;
	}

	const { targetFolder, ...changes } = input.output;

	try {
		const result = await getImageService().updateImage({
			...changes,
			targetFolderLabel: targetFolder,
		});

		ok(
			res,
			{
				id: result.id,
				ok: true,
				src: result.src,
			},
			"Images:updateItem",
		);
	} catch (error) {
		if (!(error instanceof Error)) {
			throw error;
		}

		const { message } = error;

		if (message === IMAGE_FILE_NOT_FOUND) {
			notFound(res, message);
			return;
		}

		if (isConflictMessage(message)) {
			conflict(res, message);
			return;
		}

		if (
			message.startsWith("Invalid src:") ||
			BAD_REQUEST_MESSAGES.has(message)
		) {
			badRequest(res, message);
			return;
		}

		throw error;
	}
};
