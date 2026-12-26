import type { MenuItem } from "@site8/shared";

/**
Encodes characters such as curly quotes the way the address bar does, so that a
menu URL and the current path can be compared.
*/
const toEncodedPath = (url: string): string =>
	new URL(url, globalThis.location.origin).pathname;

const findByPath = (
	items: readonly MenuItem[],
	path: string,
): MenuItem | undefined => {
	for (const item of items) {
		if (item.url && toEncodedPath(item.url) === path) return item;
		const match = item.items ? findByPath(item.items, path) : undefined;
		if (match) return match;
	}
	return undefined;
};

/**
The page to request for a path: a page's name, or the ID of the menu item with
that URL at any depth. A path the menu lacks gives its last two segments, which
the server looks up as parent and name.
*/
export const getGenericPageId = (
	pathname: string,
	menuItems: readonly MenuItem[],
): string => {
	const segments = pathname.split("/").filter(Boolean);
	if (segments.length < 2) return segments[0] ?? "";

	const menuItem = findByPath(
		menuItems,
		toEncodedPath(`/${segments.join("/")}`),
	);
	return menuItem ? String(menuItem.id) : segments.slice(-2).join("/");
};
