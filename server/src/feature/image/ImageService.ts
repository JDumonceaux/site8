import { constants as fsConstants } from "node:fs";
import { access, mkdir, readdir, rename, unlink } from "node:fs/promises";
import path from "node:path";
import type { ImageAddInput } from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { withFileLock } from "../../lib/filesystem/fileLock.js";
import { getCurrentYear } from "../../utils/constants.js";
import {
	getFileService,
	getImagesFileService,
} from "../../utils/ServiceFactory.js";
import type { ImagesIndexFile, ImagesIndexItem } from "../images/Image.js";
import {
	findImageRecords,
	IMAGE_FILE_NOT_FOUND,
	INVALID_FILE_NAME_CHARACTERS,
	normalizeFolder,
	parseImageSrc as parseImageSource,
	TARGET_FOLDER_NOT_FOUND,
	toCapitalizedFolderName,
	toImageSrc as toImageSource,
} from "../images/imageUtils.js";

// ---------------------------------------------------------------------------
// Public parameter / result types
// ---------------------------------------------------------------------------

type UpdateImageParams = {
	readonly description?: string;
	readonly src: string;
	readonly targetFileName: string;
	readonly targetFolderLabel?: string;
	readonly title?: string;
};

type UpdateImageResult = {
	readonly id: number;
	readonly src: string;
};

// ---------------------------------------------------------------------------
// Private helpers
// ---------------------------------------------------------------------------

type UpdateImageItemOptions = {
	readonly hasDescriptionUpdate: boolean;
	readonly hasTitleUpdate: boolean;
	readonly recordId: number;
	readonly targetFileName: string;
	readonly targetFolder: string;
	readonly trimmedDescription: string | undefined;
	readonly trimmedTitle: string | undefined;
};

const buildUpdatedImageItem = (
	base: ImagesIndexItem,
	options: UpdateImageItemOptions,
): ImagesIndexItem => {
	const withoutSource = { ...base };
	delete withoutSource.src;

	let result: ImagesIndexItem = {
		...withoutSource,
		fileName: options.targetFileName,
		folder: options.targetFolder,
		id: options.recordId,
	};

	if (options.hasDescriptionUpdate) {
		if (options.trimmedDescription) {
			result = { ...result, description: options.trimmedDescription };
		} else {
			const withoutDescription = { ...result };
			delete withoutDescription.description;
			result = withoutDescription;
		}
	}

	if (options.hasTitleUpdate) {
		if (options.trimmedTitle) {
			result = { ...result, title: options.trimmedTitle };
		} else {
			const withoutTitle = { ...result };
			delete withoutTitle.title;
			result = withoutTitle;
		}
	}

	return result;
};

// ---------------------------------------------------------------------------
// ImageService
// ---------------------------------------------------------------------------

const doesPathExist = async (absolutePath: string): Promise<boolean> => {
	try {
		await access(absolutePath, fsConstants.F_OK);
		return true;
	} catch {
		return false;
	}
};

const parseSourceOrThrow = (
	src: string,
): { readonly fileName: string; readonly folder: string } => {
	const parsed = parseImageSource(src);
	if (!parsed?.fileName) {
		throw new Error(`Invalid src: ${src}`);
	}
	return { fileName: parsed.fileName, folder: normalizeFolder(parsed.folder) };
};

const hasOtherEntryAtPath = (
	items: readonly ImagesIndexItem[],
	recordId: number,
	folder: string,
	fileName: string,
): boolean => {
	const folderLower = folder.toLowerCase();
	const fileNameLower = fileName.toLowerCase();
	return items.some(
		(item) =>
			item.id !== recordId &&
			typeof item.fileName === "string" &&
			item.fileName.toLowerCase() === fileNameLower &&
			normalizeFolder(item.folder ?? "").toLowerCase() === folderLower,
	);
};

export class ImageService {
	private readonly fileService = getFileService();

	// -------------------------------------------------------------------------
	// addItem
	// -------------------------------------------------------------------------

	public async addItem(
		entry: ImageAddInput["entry"],
	): Promise<{ readonly id: number }> {
		return withFileLock(FilePath.getDataDir("images.json"), async () => {
			const imagesIndex = await this.readIndex();
			const items = [...(imagesIndex.items ?? [])];

			const newId =
				items.length > 0
					? Math.max(...items.map((item) => item.id ?? 0)) + 1
					: 1;

			const newEntry: ImagesIndexItem = { ...entry, id: newId };

			await this.writeIndex({ ...imagesIndex, items: [...items, newEntry] });

			return { id: newId };
		});
	}

	// -------------------------------------------------------------------------
	// deleteItem
	// -------------------------------------------------------------------------

	public async deleteItem(source: string): Promise<{
		readonly deletedFile: boolean;
		readonly removedEntries: number;
	}> {
		return withFileLock(FilePath.getDataDir("images.json"), async () => {
			const parsed = parseImageSource(source);
			if (!parsed) {
				throw new Error("Invalid image src");
			}

			const imagePath = path.join(
				FilePath.getImageDirAbsolute(),
				parsed.folder,
				parsed.fileName,
			);

			let isDeletedFile = false;
			try {
				// eslint-disable-next-line security/detect-non-literal-fs-filename -- path is constructed from validated parsed src
				await unlink(imagePath);
				isDeletedFile = true;
			} catch (error) {
				if (
					!(error instanceof Error) ||
					!("code" in error) ||
					(error as NodeJS.ErrnoException).code !== "ENOENT"
				) {
					throw error;
				}
			}

			const imagesIndex = await this.readIndex();
			const items = imagesIndex.items ?? [];
			const sourceLower = source.toLowerCase();
			const fileNameLower = parsed.fileName.toLowerCase();
			const folderLower = normalizeFolder(parsed.folder).toLowerCase();
			// Also catches the record whose stored folder is out of date.
			const candidates = findImageRecords(
				items,
				parsed.fileName,
				parsed.folder,
			);
			const matchedRecord = candidates.length === 1 ? candidates[0] : undefined;

			const filteredItems = items.filter((item) => {
				if (item === matchedRecord) {
					return false;
				}
				if (
					typeof item.src === "string" &&
					item.src.toLowerCase() === sourceLower
				) {
					return false;
				}
				if (
					typeof item.fileName === "string" &&
					item.fileName.toLowerCase() === fileNameLower &&
					normalizeFolder(item.folder ?? "").toLowerCase() === folderLower
				) {
					return false;
				}
				return true;
			});

			const removedEntries = items.length - filteredItems.length;
			if (removedEntries > 0) {
				await this.writeIndex({ ...imagesIndex, items: filteredItems });
			}

			return { deletedFile: isDeletedFile, removedEntries };
		});
	}

	// -------------------------------------------------------------------------
	// updateImage
	// -------------------------------------------------------------------------

	public async updateImage(
		params: UpdateImageParams,
	): Promise<UpdateImageResult> {
		return withFileLock(FilePath.getDataDir("images.json"), async () => {
			// 1. Parse src into fileName + folder, match record on these two attributes
			const imagesIndex = await this.readIndex();
			const items = imagesIndex.items ?? [];

			const { fileName: currentFileName, folder: currentFolder } =
				parseSourceOrThrow(params.src);
			if (
				!getImagesFileService().getFileCheck()(currentFolder, currentFileName)
			) {
				throw new Error(IMAGE_FILE_NOT_FOUND);
			}
			const candidates = findImageRecords(
				items,
				currentFileName,
				currentFolder,
			);

			if (candidates.length > 1) {
				throw new Error(
					`Several image records share the file name ${currentFileName}; fix images.json first`,
				);
			}

			const [sourceItem] = candidates;

			// 2. If no match, add a new record (upsert)
			const recordId = this.resolveRecordId(sourceItem, items);

			// From here on, use the name and folder in the src. They come from the
			// disk, while the record's folder or letter case may be out of date.

			// 3. Validate target file name
			const targetFileName = this.validateTargetFileName(
				params.targetFileName,
				currentFileName,
			);

			// 4. Resolve target folder (keep current folder if no new folder label given)
			const targetFolder = await this.resolveTargetFolder(
				params.targetFolderLabel,
				currentFolder,
			);

			// 5. Guard against a different index entry already occupying the target
			// path. This must run before the file is moved, or a failure here would
			// leave the file moved but the index still pointing at the old path.
			if (hasOtherEntryAtPath(items, recordId, targetFolder, targetFileName)) {
				throw new Error("File name already exists");
			}

			// 6. Build absolute paths and move/rename the physical file if needed
			const sourceAbsolutePath = path.join(
				FilePath.getImageDirAbsolute(),
				normalizeFolder(path.join(currentFolder, currentFileName)),
			);
			const targetAbsolutePath = path.join(
				FilePath.getImageDirAbsolute(),
				normalizeFolder(path.join(targetFolder, targetFileName)),
			);

			if (sourceAbsolutePath !== targetAbsolutePath) {
				await this.moveImageFile(sourceAbsolutePath, targetAbsolutePath);
			}

			const updatedSource = toImageSource(targetFolder, targetFileName);

			// 7. Persist updated index
			const hasDescriptionUpdate = params.description !== undefined;
			const trimmedDescription = params.description?.trim();
			const hasTitleUpdate = params.title !== undefined;
			const trimmedTitle = params.title?.trim();

			const isNewRecord = items.every((item) => item.id !== recordId);

			const buildOptions: UpdateImageItemOptions = {
				hasDescriptionUpdate,
				hasTitleUpdate,
				recordId,
				targetFileName,
				targetFolder,
				trimmedDescription,
				trimmedTitle,
			};

			const baseForNew: ImagesIndexItem = {
				fileName: currentFileName,
				folder: currentFolder,
				id: recordId,
			};

			const updatedItems = isNewRecord
				? [
						...items,
						buildUpdatedImageItem(sourceItem ?? baseForNew, buildOptions),
					]
				: items.map((item) =>
						item.id === recordId
							? buildUpdatedImageItem(item, buildOptions)
							: item,
					);

			await this.writeIndex({ ...imagesIndex, items: updatedItems });

			return { id: recordId, src: updatedSource };
		});
	}

	private resolveRecordId(
		sourceItem: ImagesIndexItem | undefined,
		items: readonly ImagesIndexItem[],
	): number {
		if (!sourceItem) {
			return items.length > 0
				? Math.max(...items.map((item) => item.id ?? 0)) + 1
				: 1;
		}
		if (typeof sourceItem.id !== "number") {
			throw new TypeError("Image record is missing an id");
		}
		return sourceItem.id;
	}

	private validateTargetFileName(
		rawTargetFileName: string,
		sourceFileName: string,
	): string {
		const targetFileName = rawTargetFileName.trim();
		if (!targetFileName) {
			throw new Error("targetFileName is required");
		}

		// A name, not a path: separators or ".." could move the file elsewhere.
		if (/[/\\]/u.test(targetFileName) || targetFileName.includes("..")) {
			throw new Error("File name cannot contain /, \\ or ..");
		}

		// Windows cannot store these; ":" would write to a hidden stream instead.
		if (/[\p{Cc}"*:<>?|]/u.test(targetFileName)) {
			throw new Error(INVALID_FILE_NAME_CHARACTERS);
		}

		const targetFileNameBase = path.parse(targetFileName).name.trim();
		if (targetFileNameBase.length < 3) {
			throw new Error("File name must be at least 3 characters");
		}

		const sourceExtension = path.extname(sourceFileName).toLowerCase();
		const targetExtension = path.extname(targetFileName).toLowerCase();
		if (sourceExtension !== targetExtension) {
			throw new Error("File extension cannot be changed");
		}

		return targetFileName;
	}

	private async resolveTargetFolder(
		targetFolderLabel: string | undefined,
		currentFolder: string,
	): Promise<string> {
		if (!targetFolderLabel) {
			return normalizeFolder(currentFolder);
		}
		const targetFolderName =
			await this.resolveCurrentYearFolderName(targetFolderLabel);
		if (!targetFolderName) {
			throw new Error(TARGET_FOLDER_NOT_FOUND);
		}
		const year = String(getCurrentYear());
		return normalizeFolder(path.join(year, targetFolderName));
	}

	// -------------------------------------------------------------------------
	// Private helpers
	// -------------------------------------------------------------------------

	private async moveImageFile(
		sourceAbsolutePath: string,
		targetAbsolutePath: string,
	): Promise<void> {
		const targetDir = path.dirname(targetAbsolutePath);
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- paths are constructed from validated rename params
		await mkdir(targetDir, { recursive: true });
		// Windows finds the source itself when only the letter case changes, so
		// that case looks for the exact new name instead.
		const isCaseChange =
			sourceAbsolutePath.toLowerCase() === targetAbsolutePath.toLowerCase();
		let isTaken: boolean;
		if (isCaseChange) {
			// eslint-disable-next-line security/detect-non-literal-fs-filename -- see above
			const fileNames = await readdir(targetDir);
			isTaken = fileNames.includes(path.basename(targetAbsolutePath));
		} else {
			isTaken = await doesPathExist(targetAbsolutePath);
		}
		if (isTaken) {
			throw new Error("File name already exists");
		}
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- paths are constructed from validated rename params
		await rename(sourceAbsolutePath, targetAbsolutePath);
	}

	private async readIndex(): Promise<ImagesIndexFile> {
		return this.fileService.readFile<ImagesIndexFile>(
			FilePath.getDataDir("images.json"),
		);
	}

	private async resolveCurrentYearFolderName(
		folderLabel: string,
	): Promise<string | undefined> {
		const yearDir = path.join(
			FilePath.getImageDirAbsolute(),
			String(getCurrentYear()),
		);
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- path is constructed from a known base directory constant
		const dirEntries = await readdir(yearDir, { withFileTypes: true });
		return dirEntries
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.find(
				(folderName) =>
					toCapitalizedFolderName(folderName).toLowerCase() ===
					folderLabel.toLowerCase(),
			);
	}

	private async writeIndex(data: ImagesIndexFile): Promise<void> {
		await this.fileService.writeFile(data, FilePath.getDataDir("images.json"));
	}
}
