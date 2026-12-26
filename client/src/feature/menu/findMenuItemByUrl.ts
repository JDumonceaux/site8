import type { MenuItem } from "@site8/shared";

// Encodes the path as the browser does and drops a trailing slash, so a menu
// url and the address it leads to compare equal.
const toPathname = (url: string): string =>
	new URL(url, "http://localhost").pathname.replace(/\/+$/u, "");

/**
 * Finds the menu item a path leads to, at any depth. If several items share
 * the url, the one nearest the top of the menu wins.
 */
export const findMenuItemByUrl = (
	items: readonly MenuItem[],
	url: string,
): MenuItem | undefined => {
	const pathname = toPathname(url);
	let level = items;

	while (level.length > 0) {
		const match = level.find(
			(item) => item.url && toPathname(item.url) === pathname,
		);
		if (match) {
			return match;
		}
		level = level.flatMap((item) => item.items ?? []);
	}

	return undefined;
};
