import { constants as fsConstants } from "node:fs";
import { access } from "node:fs/promises";

export const doesPathExist = async (absolutePath: string): Promise<boolean> => {
	try {
		await access(absolutePath, fsConstants.F_OK);
		return true;
	} catch {
		return false;
	}
};
