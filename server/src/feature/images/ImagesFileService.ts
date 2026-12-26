import { readdirSync } from "node:fs";
import path from "node:path";
import FilePath from "../../lib/filesystem/FilePath.js";
import { Logger } from "../../utils/logger.js";
import type { ImageFileLocation } from "./Image.js";

import { normalizeFolder, toImageSrc } from "./imageUtils.js";

export class ImagesFileService {
	private readonly imageDir: string = "";

	public constructor() {
		this.imageDir = FilePath.getImageDirAbsolute();
	}

	// Get all data
	public getItemsFromBaseDirectory(): ImageFileLocation[] | undefined {
		return this.getItemsFromDirectory(this.imageDir);
	}

	/**
	 * Returns a check for whether a folder and name are an image file on disk,
	 * so a request cannot move a folder or a missing file. Ignores case, as
	 * Windows does. Files in the site folder do not count.
	 */
	public getFileCheck(): (folder: string, fileName: string) => boolean {
		const files = this.getItemsFromBaseDirectory();
		if (!files) {
			throw new Error("Unable to read the images folder");
		}
		const sources = new Set(
			files.map((file) => toImageSrc(file.folder, file.fileName).toLowerCase()),
		);
		return (folder, fileName) =>
			sources.has(toImageSrc(folder, fileName).toLowerCase());
	}

	private getItemsFromDirectory(
		basePath: string,
		subPath?: string,
	): ImageFileLocation[] | undefined {
		try {
			const fullPath = subPath ? path.join(basePath, subPath) : basePath;
			Logger.info(
				`ImagesFileService: getItemsFromDirectory -> path: ${fullPath}`,
			);

			// Every file in every subfolder, as paths relative to fullPath. The
			// listing carries each entry's type, so no separate stat per file.
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
			const items = readdirSync(fullPath, {
				recursive: true,
				withFileTypes: true,
			})
				.filter((entry) => entry.isFile())
				.map((entry) =>
					path.relative(fullPath, path.join(entry.parentPath, entry.name)),
				);

			// Return a list of images
			const returnValue: ImageFileLocation[] = items.map((x) => {
				return {
					fileName: path.basename(x),
					folder: normalizeFolder(path.dirname(x)),
				};
			});

			// Filter out 'site' folder and placeholder files
			const filteredImages = returnValue.filter(
				(x) => x.folder !== "site" && x.fileName !== ".gitkeep",
			);

			return filteredImages;
		} catch (error) {
			Logger.error(
				`ImagesFileService: getItemsFromDirectory -> ${String(error)}`,
			);
		}
		return undefined;
	}
}
