const pluralImages = (count: number): string =>
	`${count} image${count === 1 ? "" : "s"}`;

/**
The message shown after a bulk move, including images the server skipped.
*/
export const describeMoveResult = (
	movedCount: number,
	skippedCount: number,
): string => {
	const moved = `Moved ${pluralImages(movedCount)}`;

	if (skippedCount === 0) {
		return moved;
	}

	return `${moved}. ${pluralImages(skippedCount)} ${skippedCount === 1 ? "was" : "were"} not moved because the file is missing or that folder already has a file with the same name.`;
};
