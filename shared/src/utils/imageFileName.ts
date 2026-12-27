/**
 * Why an image can't be given a file name.
 */
export const IMAGE_FILE_NAME_ERRORS = {
	characters: 'File name cannot contain < > : " | ? * or control characters',
	extension: "File extension cannot be changed",
	length: "File name must be at least 3 characters",
	path: "File name cannot contain /, \\ or ..",
} as const;

const MIN_BASE_NAME_LENGTH = 3;

/**
 * Splits off the extension, dot included. A leading dot starts a name, not an
 * extension.
 */
const splitExtension = (fileName: string): readonly [string, string] => {
	const dotIndex = fileName.lastIndexOf(".");
	return dotIndex > 0
		? [fileName.slice(0, dotIndex), fileName.slice(dotIndex)]
		: [fileName, ""];
};

/**
 * Checks a new name for an image file. The form shows the reason while typing,
 * and the server refuses the same names.
 */
export const getImageFileNameError = (
	targetFileName: string,
	sourceFileName: string,
): string | undefined => {
	const fileName = targetFileName.trim();

	// A name, not a path: separators or ".." could move the file elsewhere.
	if (/[/\\]/u.test(fileName) || fileName.includes("..")) {
		return IMAGE_FILE_NAME_ERRORS.path;
	}

	// Windows cannot store these; ":" would write to a hidden stream instead.
	if (/[\p{Cc}"*:<>?|]/u.test(fileName)) {
		return IMAGE_FILE_NAME_ERRORS.characters;
	}

	const [baseName, extension] = splitExtension(fileName);
	if (baseName.trim().length < MIN_BASE_NAME_LENGTH) {
		return IMAGE_FILE_NAME_ERRORS.length;
	}

	const [, sourceExtension] = splitExtension(sourceFileName);
	return extension.toLowerCase() === sourceExtension.toLowerCase()
		? undefined
		: IMAGE_FILE_NAME_ERRORS.extension;
};
