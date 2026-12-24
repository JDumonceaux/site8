import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * The throwaway copy that startApi.mjs makes. Specs read it to check what a
 * save wrote to disk, not only what the page shows.
 */
const getRoot = (): string => {
	const root = process.env.E2E_ROOT;
	if (!root) {
		throw new Error("E2E_ROOT is not set; run the tests with playwright.");
	}
	return root;
};

/**
 * The items of a data file in the copy, such as "places.json".
 */
export const readItems = <T>(fileName: string): T[] => {
	const text = readFileSync(
		path.join(getRoot(), "server", "data", fileName),
		"utf8",
	);
	return (JSON.parse(text) as { items: T[] }).items;
};

/**
 * A path inside the copy's image folder.
 */
export const imagePath = (...parts: string[]): string =>
	path.join(getRoot(), "client", "public", "images", ...parts);
