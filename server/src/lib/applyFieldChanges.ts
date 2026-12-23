const isEmptyValue = (value: unknown): boolean =>
	value === undefined ||
	value === null ||
	value === "" ||
	(Array.isArray(value) && value.length === 0);

/**
JSON with object keys sorted, so equal values compare equal in any order.
*/
const toComparableJson = (value: unknown): string =>
	JSON.stringify(value, (_key, nested: unknown) =>
		nested !== null && typeof nested === "object" && !Array.isArray(nested)
			? Object.fromEntries(
					Object.entries(nested).toSorted(([a], [b]) => a.localeCompare(b)),
				)
			: nested,
	);

/**
 * Applies edited fields to a stored record. A key the changes leave out (or
 * set to undefined) keeps the stored value, and `null` clears it. A stored
 * value that is already empty ("" or []) is kept when cleared, so saving an
 * unchanged record does not alter it. A value equal to the stored one apart
 * from key order keeps the stored value, so validation that rebuilds objects
 * does not reorder keys in the file. Keys the changes do not cover are kept.
 */
export const applyFieldChanges = <T extends object>(
	existing: T,
	changes: object,
): T => {
	const stored = existing as Record<string, unknown>;
	const entries = Object.entries(changes).filter(
		([key, value]) =>
			value !== undefined &&
			toComparableJson(value) !== toComparableJson(stored[key]),
	);
	const clearedKeys = new Set(
		entries
			.filter(([key, value]) => value === null && !isEmptyValue(stored[key]))
			.map(([key]) => key),
	);
	const merged: Record<string, unknown> = {
		...stored,
		...Object.fromEntries(entries.filter(([, value]) => value !== null)),
	};

	return Object.fromEntries(
		Object.entries(merged).filter(([key]) => !clearedKeys.has(key)),
	) as T;
};
