import {
	getImageFileNameError,
	type ImageIdentifyResponse,
	type ImageItem,
	type ImageUpdateInput,
} from "@site8/shared";

type FormValidationResult = {
	readonly fileNameMessages?: {
		readonly warning?: string;
	};
	readonly hasValidationErrors: boolean;
	readonly isValid: boolean;
};

export const describeIdentifyResult = ({
	description,
	title,
}: ImageIdentifyResponse): string =>
	[title && `Title: ${title}`, description && `Description: ${description}`]
		.filter(Boolean)
		.join("\n") || "Identified.";

export const describeIdentifyError = (error: unknown): string => {
	const message = error instanceof Error ? error.message : String(error);
	return /timed out|timeout|abort/iu.test(message)
		? "Identify request timed out. Please try again."
		: `Identify error: ${message}`;
};

const getFileExtension = (fileName: string): string => {
	const match = /\.[^./\\]+$/u.exec(fileName);
	return match?.[0] ?? "";
};

export const getFileNameFromSource = (source: string): string => {
	const segments = source.split("/").filter(Boolean);
	return segments.at(-1) ?? "";
};

export const toSuggestedFileName = (
	title: string,
	currentFileName: string,
): string => {
	const extension = getFileExtension(currentFileName);
	// Windows refuses some of these characters; # and % would break the image's URL.
	const baseName = title
		.toLowerCase()
		.replaceAll(/\.{2,}/gu, ".")
		.split(/[\s\p{Cc}"#%*/:<>?\\_|]+/u)
		.filter(Boolean)
		.join("_")
		.replace(/^\./u, "")
		.replace(/\.$/u, "");
	return baseName ? `${baseName}${extension}` : currentFileName;
};

/**
The fields to save, or undefined when nothing differs from the image. A title
made from the file name counts as changed only once it is edited, so that it is
not saved as a real one.
*/
export const getImageChanges = (
	image: ImageItem,
	values: {
		readonly description: string;
		readonly isTitleEdited: boolean;
		readonly targetFileName: string;
		readonly targetFolder: string;
		readonly title: string;
	},
): ImageUpdateInput | undefined => {
	const originalFileName = getFileNameFromSource(image.src);
	const targetFileName = values.targetFileName.trim() || originalFileName;
	const isTitleChanged = image.isTitleGenerated
		? values.isTitleEdited
		: values.title !== image.title;
	const changes = {
		...(values.description !== (image.description ?? "") && {
			description: values.description,
		}),
		...(values.targetFolder && { targetFolder: values.targetFolder }),
		...(isTitleChanged && { title: values.title }),
	};

	return targetFileName === originalFileName &&
		Object.keys(changes).length === 0
		? undefined
		: { ...changes, src: image.src, targetFileName };
};

export const validateEditForm = ({
	hasImage,
	isWorking,
	originalFileName,
	targetFileName,
	title,
}: {
	readonly hasImage: boolean;
	readonly isWorking: boolean;
	readonly originalFileName: string;
	readonly targetFileName: string;
	readonly title: string;
}): FormValidationResult => {
	const hasTitle = Boolean(title.trim());
	const hasTargetFileName = Boolean(targetFileName.trim());
	// A blank name keeps the original one.
	const fileNameError = hasTargetFileName
		? getImageFileNameError(targetFileName, originalFileName)
		: undefined;

	const hasValidationErrors =
		!hasImage || !hasTitle || fileNameError !== undefined;
	const isValid = !hasValidationErrors && !isWorking;

	return {
		...(fileNameError !== undefined && {
			fileNameMessages: { warning: fileNameError },
		}),
		hasValidationErrors,
		isValid,
	};
};
