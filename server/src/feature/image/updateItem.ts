import type { Request, Response } from "express";

import { badRequest, conflict, ok } from "../../lib/http/ResponseHelper.js";
import { getImageService } from "../../utils/ServiceFactory.js";

type UpdateItemResponse = {
	readonly id: number;
	readonly ok: boolean;
	readonly src: string;
};

const isConflictMessage = (message: string): boolean =>
	message === "File name already exists" ||
	message.startsWith("Several image records share the file name");

const BAD_REQUEST_MESSAGES = new Set([
	"File extension cannot be changed",
	"File name cannot contain /, \\ or ..",
	"File name must be at least 3 characters",
	"Image record is missing a fileName",
]);

export const updateItem = async (
	req: Request,
	res: Response<UpdateItemResponse | { error: string }>,
): Promise<void> => {
	type UpdateItemRequestBody = {
		readonly description?: string;
		readonly src?: string;
		readonly targetFileName?: string;
		readonly targetFolder?: string;
		readonly title?: string;
	};
	const {
		description,
		src,
		targetFileName: rawTargetFileName,
		targetFolder: rawTargetFolder,
		title: rawTitle,
	} = req.body as UpdateItemRequestBody;
	const source = src?.trim();

	if (!source?.startsWith("/images/")) {
		badRequest(res, "src is required and must start with /images/");
		return;
	}

	if (description !== undefined && typeof description !== "string") {
		badRequest(res, "description must be a string");
		return;
	}

	const targetFileName = rawTargetFileName?.trim();

	if (!targetFileName) {
		badRequest(res, "targetFileName is required");
		return;
	}

	const targetFolder = rawTargetFolder?.trim();
	const title = rawTitle?.trim();
	const service = getImageService();

	try {
		const result = await service.updateImage({
			description,
			src: source,
			targetFileName,
			targetFolderLabel: targetFolder,
			title,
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
