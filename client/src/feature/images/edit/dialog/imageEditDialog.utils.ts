type FormValidationResult = {
	readonly fileNameMessages?: {
		readonly warning?: string;
	};
	readonly hasValidationErrors: boolean;
	readonly isValid: boolean;
};

const EXTENSION_WARNING_MESSAGES = {
	warning: "File extension cannot be changed",
} as const;

const getFileExtension = (fileName: string): string => {
	const match = /\.[^./\\]+$/u.exec(fileName);
	return match?.[0] ?? "";
};

const hasExtensionChanged = (
	originalFileName: string,
	nextFileName: string,
): boolean => {
	return (
		getFileExtension(originalFileName).toLowerCase() !==
		getFileExtension(nextFileName).toLowerCase()
	);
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
	const isExtensionChanged =
		hasTargetFileName && hasExtensionChanged(originalFileName, targetFileName);
	const fileNameMessages = isExtensionChanged
		? EXTENSION_WARNING_MESSAGES
		: undefined;

	const isValid = hasImage && hasTitle && !isExtensionChanged && !isWorking;
	const hasValidationErrors = !hasImage || !hasTitle || isExtensionChanged;

	return {
		...(fileNameMessages && { fileNameMessages }),
		hasValidationErrors,
		isValid,
	};
};
