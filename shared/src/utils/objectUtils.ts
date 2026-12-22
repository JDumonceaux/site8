export type IdType = {
	readonly id: number;
};

export const removeEmptyAttributes = <T extends Record<string, unknown>>(
	obj: T,
): Partial<T> => {
	const filtered = Object.entries(obj)
		.filter(([, value]) => value != null)
		.filter(([, value]) => {
			if (typeof value === "string") {
				return value.trim() !== "";
			}
			if (Array.isArray(value)) {
				return value.length > 0;
			}
			return true;
		});

	return Object.fromEntries(filtered) as Partial<T>;
};

export const trimAttributes = <T extends Record<string, unknown>>(
	obj: T,
): T => {
	const entries = Object.entries(obj).map(([key, value]) => [
		key,
		typeof value === "string" ? value.trim() : value,
	]);

	return Object.fromEntries(entries) as T;
};

export const sortObjectKeys = <T extends Record<string, unknown>>(
	obj: T,
): T => {
	const sortedKeys = Object.keys(obj).toSorted((first, second) =>
		first.localeCompare(second),
	);
	const entries = sortedKeys.map((key) => [key, obj[key]]);

	return Object.fromEntries(entries) as T;
};

export const cleanUpData = <T extends Record<string, unknown>>(data: T): T => {
	const cleaned = removeEmptyAttributes(data);
	const sorted = sortObjectKeys(cleaned);
	const trimmed = trimAttributes(sorted);

	if ("id" in trimmed && typeof trimmed.id === "number") {
		const { id, ...rest } = trimmed;
		return { id, ...rest } as unknown as T;
	}

	return trimmed as T;
};

export const getNextId = (
	items: readonly IdType[] | undefined,
): number | undefined => {
	if (!items?.length) {
		return undefined;
	}

	const sorted = items.toSorted((first, second) => first.id - second.id);
	const [{ id: firstId }] = sorted;

	for (let index = 0; index < sorted.length; index += 1) {
		const nextId = firstId + index;
		if (sorted.every((item) => item.id !== nextId)) {
			return nextId;
		}
	}

	return firstId + sorted.length;
};

export const getNextIdFromPos = (
	items: readonly IdType[] | undefined,
	start: number,
):
	| undefined
	| {
			readonly index: number;
			readonly value: number;
	  } => {
	if (!items?.length) {
		return undefined;
	}

	const sorted = items.toSorted((first, second) => first.id - second.id);
	const maxId = sorted.at(-1)?.id ?? 0;
	const startId = sorted[start]?.id ?? maxId + 1;

	for (let index = start; index < sorted.length; index += 1) {
		const nextId = startId + (index - start);
		if (sorted.every((item) => item.id !== nextId)) {
			return { index, value: nextId };
		}
	}

	return { index: sorted.length, value: startId + (sorted.length - start) };
};
