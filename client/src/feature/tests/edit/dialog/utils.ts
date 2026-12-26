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

	if (
		storedCode &&
		JSON.stringify(withCodeIds(storedCode)) === JSON.stringify(editedCode)
	) {
		return storedCode as TestCode[];
	}

	return editedCode.map((codeItem) => ({
		...codeItem,
		type: normalizeType(codeItem.type),
	}));
};

/**
 * Gives every code item an id. Some stored items have none, although the type
 * says they do, and the server rejects a new test whose code lacks one.
 */
export const withCodeIds = (
	code: readonly (Omit<TestCode, "id"> & Partial<Pick<TestCode, "id">>)[],
): TestCode[] => {
	let lastId = Math.max(0, ...code.map((codeItem) => codeItem.id ?? 0));

	return code.map((codeItem) => {
		if (codeItem.id !== undefined) {
			return { ...codeItem, id: codeItem.id };
		}

		lastId += 1;
		return { ...codeItem, id: lastId };
	});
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
