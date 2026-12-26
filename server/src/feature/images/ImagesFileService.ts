import {
	existsSync,
	mkdirSync,
	readdirSync,
	renameSync,
	statSync,
} from "node:fs";
import path from "node:path";
import FilePath from "../../lib/filesystem/FilePath.js";
import { Logger } from "../../utils/logger.js";
import type { ImageFileEdit, ImageFileLocation } from "./Image.js";

import { normalizeFolder, toImageSrc } from "./imageUtils.js";

export class ImagesFileService {
	private readonly imageDir: string = "";

	public constructor() {
		this.imageDir = FilePath.getImageDirAbsolute();
	}

	public fixNames(): boolean {
		try {
			// All the files and all the directories
			// If encoding is missing, returns buffer vs. strings
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
			const items = readdirSync(this.imageDir, {
				encoding: "utf8",
				recursive: true,
			});

			for (const item of items) {
				const itemPath = path.join(this.imageDir, item);
				// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
				const stats = statSync(itemPath);
				if (stats.isFile()) {
					// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
					renameSync(itemPath, itemPath.toLowerCase());
				}
			}

			return true;
		} catch (error) {
			Logger.error(`ImagesFileService: fixNames -> ${String(error)}`);
			return false;
		}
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
			files.map((file) =>
				toImageSrc(file.folder, file.fileName).toLowerCase(),
			),
		);
		return (folder, fileName) =>
			sources.has(toImageSrc(folder, fileName).toLowerCase());
	}

	/**
	 * Moves the specified items to a new location.
	 * @param items - An array of ImageFileEdit objects representing the items to be moved.
	 * @returns A Promise that resolves to a boolean indicating whether the move operation was successful.
	 */
	public moveItems(items: readonly ImageFileEdit[] | undefined): boolean {
		try {
			Logger.info(
				`ImagesFileService: moveItems. -> (${items ? items.length : 0}) to move.`,
			);

			const updates: readonly ImageFileEdit[] = [];
			if (!updates || updates.length === 0) {
				Logger.info(`ImagesFileService: moveItems. -> no items to update`);
				return true;
			}

			for (const item of updates) {
				if (!item.fileName || !item.folder) {
					Logger.error(
						`ImagesFileService: moveItems -> fileName or folder is missing.`,
					);
					return false;
				}

				const { fileName, folder, originalFolder = "" } = item;
				const currentLocation = path.join(
					this.imageDir,
					originalFolder,
					fileName,
				);
				const moveTo = path.join(this.imageDir, folder, fileName);
				const moveToPath = path.join(this.imageDir, folder);

				// Create the folder if needed
				try {
					// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
					if (!existsSync(moveToPath)) {
						Logger.info(`ImagesFileService: creating folder -> ${moveToPath}.`);
						// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
						mkdirSync(moveToPath);
					}
				} catch (error) {
					Logger.error(
						`ImagesFileService: Error creating folder -> ${String(error)}`,
					);
				}

				// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
				if (existsSync(moveTo)) {
					Logger.warn(
						`ImagesFileService: Unable to move file -> ${moveTo} already exists.`,
					);
					return false;
				}
				// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync
				renameSync(currentLocation, moveTo);
			}
			return true;
		} catch (error) {
			Logger.error(`ImagesFileService: moveItems ->  ${String(error)}`);
			return false;
		}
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
