import { constants as fsConstants } from "node:fs";
import { access, mkdir, readdir, rename } from "node:fs/promises";
import path from "node:path";
import type {
	Collection,
	Image,
	ImageFile,
	ImageFiles,
	ImageMoveResponse,
	MatchedFilter,
} from "@site8/shared";
import FilePath from "../../lib/filesystem/FilePath.js";
import type { FileService } from "../../lib/filesystem/FileService.js";
import { withFileLock } from "../../lib/filesystem/fileLock.js";
import { getCurrentYear } from "../../utils/constants.js";
import type { ImageFileLocation, ImagesIndexFile } from "./Image.js";
import type { ImagesFileService } from "./ImagesFileService.js";
import type { ImagesService } from "./ImagesService.js";

import {
	findImageRecords,
	isSiteFolder,
	normalizeFolder,
	parseImageSrc as parseImageSource,
	TARGET_FOLDER_NOT_FOUND,
	toCapitalizedFolderName,
	toImageSrc as toImageSource,
	toTitle,
} from "./imageUtils.js";

type MoveImagesResult = Omit<ImageMoveResponse, "ok">;

const doesPathExist = async (absolutePath: string): Promise<boolean> => {
	try {
		await access(absolutePath, fsConstants.F_OK);
		return true;
	} catch {
		return false;
	}
};

type NewImageJsonEntry = {
	readonly fileName: string;
	readonly folder: string;
};

type ImagesJsonEntry = {
	readonly fileName: string;
	readonly folder: string;
	readonly id: number;
} & Record<string, unknown>;

const filterByMatched = <T extends { readonly id?: number }>(
	items: T[],
	matchedFilter: MatchedFilter,
): T[] => {
	if (matchedFilter === "matchedOnly") {
		return items.filter((item) => (item.id ?? 0) > 0);
	}
	if (matchedFilter === "unmatchedOnly") {
		return items.filter((item) => (item.id ?? 0) <= 0);
	}
	return items;
};

export class ImagesApiService {
	private readonly fileService: FileService;
	private readonly imagesFileService: ImagesFileService;
	private readonly imagesService: ImagesService;

	public constructor(
		fileService: FileService,
		imagesFileService: ImagesFileService,
		imagesService: ImagesService,
	) {
		this.fileService = fileService;
		this.imagesFileService = imagesFileService;
		this.imagesService = imagesService;
	}

	public async deleteImageEntry(id: number): Promise<boolean> {
		const imagesIndex = await this.readImagesIndexFile();
		const items = [...(imagesIndex.items ?? [])];
		const filteredItems = items.filter((item) => item.id !== id);

		if (filteredItems.length === items.length) {
			return false;
		}

		await this.fileService.writeFile(
			{
				...imagesIndex,
				items: filteredItems,
			},
			FilePath.getDataDir("images.json"),
		);

		return true;
	}

	public async getAllItems(
		folder?: string,
		matchedFilter: MatchedFilter = "all",
	): Promise<ImageFiles> {
		const files = this.expandImageFile(this.getDirectoryImages());
		const imageRecords = await this.readImageItems();
		const recordMap = this.buildImageRecordMap(imageRecords);

		const merged = files.map((file) =>
			this.mergeFileWithRecord(file, recordMap),
		);

		const folderFiltered = folder
			? merged.filter(
					(item) =>
						toCapitalizedFolderName(
							item.folder.split("/").at(-1) ?? "",
						).toLowerCase() === folder.toLowerCase(),
				)
			: merged;

		const matchedFiltered = filterByMatched(folderFiltered, matchedFilter);

		return {
			items: matchedFiltered,
			metadata: {
				title: "Images",
				totalItems: matchedFiltered.length,
			},
		};
	}

	public async getFolderNames(): Promise<Collection<string>> {
		const yearDir = path.join(
			FilePath.getImageDirAbsolute(),
			String(getCurrentYear()),
		);

		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Path built from validated constant
		const dirEntries = await readdir(yearDir, { withFileTypes: true });
		const folderNames = dirEntries
			.filter((entry) => entry.isDirectory())
			.map((entry) => entry.name)
			.toSorted((first, second) => first.localeCompare(second));

		const items = folderNames.map(toCapitalizedFolderName);

		return {
			items,
			metadata: {
				title: `Image Folders ${String(getCurrentYear())}`,
				totalItems: items.length,
			},
		};
	}

	public getItems(): ImageFiles {
		const items = this.expandImageFile(this.getDirectoryImages());
		return {
			items,
			metadata: {
				title: "Image Files",
				totalItems: items.length,
			},
		};
	}

	public async getMatchedItems(): Promise<ImageFiles> {
		const files = this.expandImageFile(this.getDirectoryImages());
		const imageRecords = await this.readImageItems();
		const recordMap = this.buildImageRecordMap(imageRecords);

		// Returns unmatched items (id === 0, no corresponding JSON record)
		const unmatchedItems = files
			.map((file) => this.mergeFileWithRecord(file, recordMap))
			.filter((item) => item.id === 0);

		return {
			items: unmatchedItems,
			metadata: {
				title: "Unmatched Images",
				totalItems: unmatchedItems.length,
			},
		};
	}

	public async moveImagesToFolder(
		imageSrcs: readonly string[],
		targetFolderLabel: string,
	): Promise<MoveImagesResult> {
		return withFileLock(FilePath.getDataDir("images.json"), async () => {
			const year = String(getCurrentYear());
			const yearDir = path.join(FilePath.getImageDirAbsolute(), year);
			const targetFolderName =
				await this.resolveFolderNameByLabel(targetFolderLabel);

			if (!targetFolderName) {
				throw new Error(TARGET_FOLDER_NOT_FOUND);
			}

			const destinationFolderAbsolute = path.join(yearDir, targetFolderName);
			const targetFolder = normalizeFolder(path.join(year, targetFolderName));
			// eslint-disable-next-line security/detect-non-literal-fs-filename -- Path built from validated constant
			await mkdir(destinationFolderAbsolute, { recursive: true });

			const imagesIndex = await this.readImagesIndexFile();
			const items = [...(imagesIndex.items ?? [])];
			const isImageFile = this.imagesFileService.getFileCheck();
			const skippedSrcs: string[] = [];
			let movedCount = 0;

			try {
				for (const source of imageSrcs) {
					const parsed = parseImageSource(source);
					if (!parsed || !isImageFile(parsed.folder, parsed.fileName)) {
						skippedSrcs.push(source);
						continue;
					}

					const sourceRelativePath = parsed.folder
						? path.join(parsed.folder, parsed.fileName)
						: parsed.fileName;
					const sourceAbsolutePath = path.join(
						FilePath.getImageDirAbsolute(),
						sourceRelativePath,
					);
					const targetAbsolutePath = path.join(
						destinationFolderAbsolute,
						parsed.fileName,
					);

					if (sourceAbsolutePath === targetAbsolutePath) {
						continue;
					}

					// Never overwrite: a file with this name may already be in the
					// target folder, or have been moved there earlier in this loop.
					// Sequential on purpose: parallel renames could race on the same target name
					// eslint-disable-next-line no-await-in-loop -- see above
					if (await doesPathExist(targetAbsolutePath)) {
						skippedSrcs.push(source);
						continue;
					}

					// eslint-disable-next-line security/detect-non-literal-fs-filename, no-await-in-loop -- Paths validated via parseImageSrc
					await rename(sourceAbsolutePath, targetAbsolutePath);
					movedCount += 1;

					const candidates = findImageRecords(
						items,
						parsed.fileName,
						parsed.folder,
					);
					const [record] = candidates;
					if (record && candidates.length === 1) {
						items[items.indexOf(record)] = { ...record, folder: targetFolder };
					}
				}
			} finally {
				// Record the folders of the files already moved, even if a later
				// rename failed, so images.json matches the disk.
				if (movedCount > 0) {
					await this.fileService.writeFile(
						{ ...imagesIndex, items },
						FilePath.getDataDir("images.json"),
					);
				}
			}

			return { movedCount, skippedSrcs };
		});
	}

	public async updateImageEntry(
		id: number,
		updates: Partial<NewImageJsonEntry & Record<string, unknown>>,
	): Promise<ImagesJsonEntry | null> {
		const imagesIndex = await this.readImagesIndexFile();
		const items = [...(imagesIndex.items ?? [])];

		const itemIndex = items.findIndex((item) => item.id === id);
		if (itemIndex === -1) {
			return null;
		}

		const currentItem = items[itemIndex] as ImagesJsonEntry;
		const updatedItem: ImagesJsonEntry = {
			...currentItem,
			...updates,
			id,
		};

		items[itemIndex] = updatedItem;

		await this.fileService.writeFile(
			{
				...imagesIndex,
				items,
			},
			FilePath.getDataDir("images.json"),
		);

		return updatedItem;
	}

	/**
	Builds a keyed map for O(1) record lookup instead of O(n) linear scan per file.
	*/
	private buildImageRecordMap(
		imageRecords: Image[],
	): Map<string, Image | "duplicate"> {
		const map = new Map<string, Image | "duplicate">();
		for (const img of imageRecords) {
			const key = `${img.folder.toLowerCase()}/${img.fileName.toLowerCase()}`;
			map.set(key, map.has(key) ? "duplicate" : img);
		}
		return map;
	}

	private expandImageFile(items: ImageFile[]): ImageFile[] {
		return items.map((item, index) => ({
			...item,
			isTitleGenerated: true,
			seq: index,
			src: toImageSource(item.folder, item.fileName),
			title: toTitle(item.fileName),
		}));
	}

	private getDirectoryImages(): ImageFileLocation[] {
		return (this.imagesFileService.getItemsFromBaseDirectory() ?? [])
			.filter((file) => !isSiteFolder(file.folder))
			.filter((file) => path.extname(file.fileName).toLowerCase() !== ".heic");
	}

	private mergeFileWithRecord(
		file: ImageFile,
		recordMap: Map<string, Image | "duplicate">,
	): ImageFile {
		const key = `${file.folder.toLowerCase()}/${file.fileName.toLowerCase()}`;
		const record = recordMap.get(key);

		if (record === undefined) {
			return { ...file, id: 0 };
		}

		if (record === "duplicate") {
			return { ...file, id: -1 };
		}

		return {
			...file,
			...(record.description && { description: record.description }),
			id: record.id,
			...(record.title && { isTitleGenerated: undefined, title: record.title }),
		};
	}

	private async readImageItems(): Promise<Image[]> {
		const data = await this.imagesService.getItems();
		return data.items ?? [];
	}

	private async readImagesIndexFile(): Promise<ImagesIndexFile> {
		return this.fileService.readFile<ImagesIndexFile>(
			FilePath.getDataDir("images.json"),
		);
	}

	private async resolveFolderNameByLabel(
		folderLabel: string,
	): Promise<string | undefined> {
		const yearDir = path.join(
			FilePath.getImageDirAbsolute(),
			String(getCurrentYear()),
		);
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Path built from validated constant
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
}
