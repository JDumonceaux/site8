/**
 * Turns text into the form used in URLs: lowercase, without punctuation, and
 * with hyphens for spaces. Links and the pages that read them must agree.
 */
export const slugify = (text: string): string => {
	return text
		.toLowerCase()
		.trim()
		.replaceAll(/[^\s\w-]/gu, "")
		.replaceAll(/\s+/gu, "-")
		.replaceAll(/-+/gu, "-");
};
