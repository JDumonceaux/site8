/**
 * Splits a URL path into its segments, ignoring leading, trailing and repeated
 * slashes. Returns undefined when the path has no segments.
 */
export const getURLPath = (url: string): string[] | undefined => {
	const segments = url.split("/").filter((segment) => segment.trim() !== "");
	return segments.length > 0 ? segments : undefined;
};
