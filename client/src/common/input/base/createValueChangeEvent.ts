import type { ChangeEvent } from "react";

/**
Builds the change event for a value set by a button (clear, pick, standardize)
rather than typed, so handlers can read either `target` or `currentTarget`.
*/
export const createValueChangeEvent = <
	TElement extends HTMLInputElement | HTMLTextAreaElement,
>(
	value: string,
): ChangeEvent<TElement> => {
	const target = { value };
	return { currentTarget: target, target } as ChangeEvent<TElement>;
};
