/**
 * Combines an array of parent items (each with id and seq) into a comma-separated
 * "id,seq" string that splitParent can read back. Items missing either value are
 * skipped, so the pairs stay aligned.
 * Returns an empty string if items is undefined, and "0,0" if no item is complete.
 */
export const combineParent = (
	items?: { id?: number; seq?: number }[],
): string => {
	if (items == null) return "";
	const values = items.flatMap(({ id, seq }) =>
		id === undefined || seq === undefined ? [] : [String(id), String(seq)],
	);
	return values.length > 0 ? values.join(",") : "0,0";
};

/**
 * Splits a comma-separated string into an array of parent items with id and seq.
 * Returns undefined if the input is invalid or the number of values is not even.
 */
export const splitParent = (
	value?: string,
): undefined | { id: number; seq: number }[] => {
	if (value == null || value.trim() === "") return undefined;
	const parts = value.trim().split(",");
	if (parts.length % 2 !== 0) return undefined;

	const result: { id: number; seq: number }[] = [];
	for (let index = 0; index < parts.length; index += 2) {
		const idStr = parts[index];
		const seqStr = parts[index + 1];
		// eslint-disable-next-line unicorn/prefer-number-coercion -- parseInt is lenient ("" -> NaN, "12abc" -> 12); Number() would change which items are kept
		const id = Number.parseInt(idStr, 10);
		// eslint-disable-next-line unicorn/prefer-number-coercion -- parseInt is lenient ("" -> NaN, "12abc" -> 12); Number() would change which items are kept
		const seq = Number.parseInt(seqStr, 10);
		if (!Number.isNaN(id) && !Number.isNaN(seq)) {
			result.push({ id, seq });
		}
	}
	return result.length > 0 ? result : undefined;
};
