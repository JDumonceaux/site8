import { existsSync, lstatSync, rmdirSync, unlinkSync } from "node:fs";
import path from "node:path";

/**
 * The copy's link to the real server/node_modules.
 */
export const getModulesLink = (root) =>
	path.join(root, "server", "node_modules");

/**
 * Removes the copy's node_modules link without touching the folder it points
 * to. Refuses anything that is not a link.
 */
export const removeModulesLink = (root) => {
	const link = getModulesLink(root);
	let stat;
	try {
		stat = lstatSync(link);
	} catch {
		return;
	}
	if (!stat.isSymbolicLink()) {
		throw new Error(`${link} is not a link; refusing to delete it.`);
	}
	try {
		unlinkSync(link);
	} catch {
		// A Windows junction is removed as a directory.
		rmdirSync(link);
	}
	if (existsSync(link)) {
		throw new Error(`Could not remove the link ${link}.`);
	}
};
