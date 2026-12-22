/**
Parses a computed CSS length such as "12px" or "12.5" to a number.
Returns NaN for keywords like "auto" or "normal", as Number.parseFloat does.
*/
export const parseCssPixels = (value: string): number => {
	const trimmedValue = value.trim();
	const amount = trimmedValue.endsWith("px")
		? trimmedValue.slice(0, -2)
		: trimmedValue;
	return amount === "" ? NaN : Number(amount);
};
