/**
 * Common generic utility types shared across client and server.
 */

/**
 * Generic type for indexed key-value pairs.
 * Useful for array indices mapped to values.
 */
export type IndexedPair<
	TValue = string,
	TKey extends number | string = number,
> = {
	readonly key: TKey;
	readonly value: TValue;
};
