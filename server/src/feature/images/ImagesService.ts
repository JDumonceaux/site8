import {
	cleanUpData,
	getNextId as getNextIdUtil,
	type Image,
	type Images,
} from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";
import { Logger } from "../../utils/logger.js";
import { getImagesFileService } from "../../utils/ServiceFactory.js";
import { getNewIds } from "./imagesUtil.js";
import { findImageRecords } from "./imageUtils.js";

export class ImagesService extends BaseDataService<Images> {
	public constructor() {
		super({
			filePath: FilePath.getDataDir("images.json"),
		});
	}

	public async fixIndex(): Promise<boolean> {
		try {
			const data = await this.readFile();

			const fixedItems: Image[] = (data.items ?? []).map((x, index) => ({
				...x,
				id: index + 1,
			}));

			await this.writeData({ ...data, items: fixedItems });
			return true;
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : String(error);
			Logger.error(`ImagesService: fixIndex -> ${errorMessage}`, { error });
			throw new Error(`Failed to fix index: ${errorMessage}`, { cause: error });
		}
	}

	public override async getItems(): Promise<Images> {
		const data = await this.readFile();

		// Read folder and src from the files on disk, because the values stored
		// in images.json can be out of date.
		const filesByName = Map.groupBy(
			getImagesFileService().getItemsFromBaseDirectory() ?? [],
			(file) => file.fileName.toLowerCase(),
		);

		return {
			...data,
			items: (data.items ?? []).map((item) => {
				// A name can be in several folders; then only the stored folder says
				// which file this record is for.
				const files = findImageRecords(
					filesByName.get(item.fileName.toLowerCase()) ?? [],
					item.fileName,
					item.folder,
				);
				const file = files.length === 1 ? files[0] : undefined;
				const folder = file?.folder ?? "";
				return {
					...item,
					folder,
					src: this.toSrc(folder, file?.fileName ?? item.fileName),
				};
			}),
		};
	}

	public override async getNextId(): Promise<number> {
		try {
			const data = await this.readFile();
			const nextId = getNextIdUtil(data.items);
			return nextId ?? 1;
		} catch (error) {
			Logger.error(`ImagesService: getNextId -> ${String(error)}`);
			throw error;
		}
	}

	public override async listDuplicates(): Promise<{
		readonly items: string[];
	}> {
		try {
			const { items = [] } = await this.getItems();
			const srcs = items.map((x) => x.src).filter((s): s is string => !!s);
			const seen = new Set<string>();
			const duplicates = srcs.filter((source) => {
				if (seen.has(source)) return true;
				seen.add(source);
				return false;
			});
			return { items: duplicates };
		} catch (error) {
			Logger.error(`ImagesService: listDuplicates -> ${String(error)}`);
			return { items: [] };
		}
	}

	/**
	 * Retrieves new items from the /images directory and updates the existing items.
	 * @returns A Promise that resolves to the updated Images object, or undefined if an error occurs.
	 */
	public async scanForNewItems(): Promise<Images | undefined> {
		await this.updateIndexWithNewItems();
		const data = await this.readFile();
		return data;
	}

	public async updateItems(
		items: readonly Image[] | undefined,
	): Promise<boolean> {
		if (!items || !Array.isArray(items) || items.length === 0) {
			Logger.info(`ImagesService: updateItems -> no items to update`);
			return true;
		}

		const data = await this.readFile();
		if (data == null) {
			throw new Error("ImagesService: updateItems -> Unable to load index");
		}

		const updatedItems = this.prepareUpdatedItems(items, data.items ?? []);
		// Note: File operations removed - Image type doesn't have fileName/folder
		const updatedData = this.replaceUpdatedItems(
			data.items ?? [],
			updatedItems,
		);

		await this.writeData({ ...data, items: updatedData });
		return true;
	}

	/**
	 * Prepare updated items by merging with existing data
	 */
	private prepareUpdatedItems(
		items: readonly Image[],
		currentItems: readonly Image[],
	): Image[] {
		return items.map((item: Image) => {
			const matchingItems = currentItems.filter((x) => x.id === item.id);

			if (matchingItems.length === 0) {
				throw new Error(
					`ImagesService: updateItems -> item not found in index: ${item.id}`,
				);
			}

			if (matchingItems.length > 1) {
				throw new Error(
					`ImagesService: updateItems -> Duplicate items found: ${item.id}.  Please correct index`,
				);
			}

			const [currentItem] = matchingItems;
			if (!currentItem) {
				throw new Error(
					`ImagesService: updateItems -> Unexpected undefined item`,
				);
			}

			return {
				...currentItem,
				...item,
			};
		});
	}

	/**
	 * Replace updated items in the collection
	 */
	private replaceUpdatedItems(images: Image[], updatedItems: Image[]): Image[] {
		return (images ?? [])
			.map((x: Image) => {
				const foundItem = updatedItems.find((y) => y.id === x.id);
				if (foundItem) {
					const { ...rest } = foundItem;
					return cleanUpData({ ...rest });
				}
				return x;
			})
			.filter(Boolean);
	}

	private toSrc(folder: string, fileName: string): string {
		return folder ? `/images/${folder}/${fileName}` : `/images/${fileName}`;
	}

	/**
	 * Updates the index file with new items.
	 * @returns A promise that resolves to a boolean indicating whether the update was successful.
	 */
	private async updateIndexWithNewItems(): Promise<boolean> {
		try {
			// Get all images from /images directory (ImageFile[])
			const imageFiles = getImagesFileService().getItemsFromBaseDirectory();
			if (!imageFiles) {
				return false;
			}
			// Get current items (Image[])
			const data = await this.readFile();
			const currentItems: Image[] = data.items ?? [];
			// Note: Scanning for new files requires mapping ImageFile to Image
			// For now, just reassign IDs to existing items
			const modifiedItems = getNewIds(currentItems);
			// Write back file
			await this.writeData({ ...data, items: modifiedItems ?? [] });
			return true;
		} catch (error) {
			Logger.error(
				`ImagesService: updateIndexWithNewItems -> ${String(error)}`,
			);
			throw new Error("Failed to update index with new items", {
				cause: error,
			});
		}
	}
}
