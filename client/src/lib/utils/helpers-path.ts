/**
 * Splits a URL path by '/' and returns all segments after the leading slash.
 */
export const getURLPath = (url: string): string[] | undefined => {
	return url.trim() === "" ? undefined : url.split("/").slice(1);
};
