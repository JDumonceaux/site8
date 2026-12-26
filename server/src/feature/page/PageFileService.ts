import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";

import FilePath from "../../lib/filesystem/FilePath.js";
import { Logger } from "../../utils/logger.js";

export class PageFileService {
	public async getFile(id: number): Promise<string> {
		Logger.info(`PageFileService: getFile id: ${id}`);

		try {
			const filePath = this.getFileName(id);
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
			if (!existsSync(filePath)) {
				Logger.warn(
					`PageFileService: File does not exist for id ${id}, returning empty content`,
				);
				return "";
			}
			// eslint-disable-next-line security/detect-non-literal-fs-filename
			return await readFile(filePath, "utf8");
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : String(error);
			Logger.error(
				`PageFileService: Error reading file id ${id} - ${errorMessage}`,
				error,
			);
			return "";
		}
	}

	private getFileName(id: number): string {
		return FilePath.getPagesDir(`page${String(id)}-en.txt`);
	}
}
