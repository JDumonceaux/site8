/**
 * Boolean check utilities for strict-boolean-expressions ESLint rule compliance.
 * These helpers make code more explicit and prevent common truthy/falsy bugs.
 */

/**
 * Checks if a string is non-empty.
 * Use this instead of `if (str)` to satisfy strict-boolean-expressions.
 *
 * @param value - The string to check
 * @returns true if string is non-empty, false otherwise
 *
 * @example
 * ```ts
 * if (isNonEmptyString(name)) {
 *   console.log(name);
 * }
 * ```
 */
export const isNonEmptyString = (
	value: null | string | undefined,
): value is string => {
	return value !== null && value !== undefined && value !== "";
};
