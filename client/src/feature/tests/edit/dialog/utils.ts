import type { TestCode } from "@site8/shared";

/**
 * Chooses the code items to save. When the user did not change the code, the
 * stored items are returned as they are, so saving an unchanged test does not
 * re-case their types; otherwise each type is normalized.
 */
export const getCodeToSave = (
	storedCode: readonly TestCode[] | undefined,
	editedCode: readonly TestCode[],
	normalizeType: (type: string) => string,
): TestCode[] | undefined => {
	if (editedCode.length === 0) {
		return undefined;
	}

	if (storedCode && JSON.stringify(storedCode) === JSON.stringify(editedCode)) {
		return storedCode as TestCode[];
	}

	return editedCode.map((codeItem) => ({
		...codeItem,
		type: normalizeType(codeItem.type),
	}));
};

/**
 * Parse a comma-separated string of tags into an array
 */
export const parseTags = (tagString: string): string[] =>
	tagString
		.split(",")
		.map((tag) => tag.trim())
		.filter((tag) => tag.length > 0);

/**
 * Format an array of tags into a comma-separated string
 */
export const formatTags = (tags: readonly string[] | undefined): string =>
	tags?.join(", ") ?? "";
