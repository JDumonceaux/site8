import { getNextIdFromPos, type Image } from "@site8/shared";

/**
 * Assigns new IDs to image items that don't have valid IDs (id <= 0)
 * @param items - Array of image items to process
 * @returns Array with newly assigned sequential IDs, or undefined if items is undefined
 */
export const getNewIds = (items: Image[] | undefined): Image[] | undefined => {
	if (!items) return undefined;

	let startPos = 0;
	return items.map((item) => {
		if (item.id > 0) {
			return item;
		}
		const nextIdObj = getNextIdFromPos(items, startPos) ?? {
			index: 0,
			value: 0,
		};
		startPos = nextIdObj.index;
		return { ...item, id: nextIdObj.value };
	});
};
