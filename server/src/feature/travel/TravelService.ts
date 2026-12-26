import type { Place, PlaceInput, Places } from "@site8/shared";
import { applyFieldChanges } from "../../lib/applyFieldChanges.js";
import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";
import { Logger } from "../../utils/logger.js";
import { getImagesService } from "../../utils/ServiceFactory.js";
import {
	getNextPlaceId,
	locatePlace,
	type PlaceChangeResult,
} from "./placeEdits.js";

export class TravelService extends BaseDataService<Places> {
	public constructor() {
		super({
			filePath: FilePath.getDataDir("places.json"),
		});
	}

	/**
	Creates a place from the edited fields and returns its new id.
	*/
	public async addItem(input: PlaceInput): Promise<number> {
		return this.withWriteLock(async () => {
			const data = await this.readFile();
			const items = data.items ?? [];
			const id = getNextPlaceId(items);
			const newPlace = applyFieldChanges({ id, name: "" }, input);

			await this.writeFile({ ...data, items: [...items, newPlace] });
			Logger.info(`TravelService: addItem: Added place ${id}`);
			return id;
		});
	}

	/**
	 * Copies the stored place, including its images and urls, under a new id,
	 * and applies the edited fields to the copy.
	 * @returns The new id, or why the source place could not be copied
	 */
	public async copyItem(
		sourceId: number,
		input: PlaceInput,
	): Promise<Exclude<PlaceChangeResult, "done"> | number> {
		return this.withWriteLock(async () => {
			const data = await this.readFile();
			const items = data.items ?? [];
			const { index: sourceIndex, problem } = locatePlace(items, sourceId);
			const source = items[sourceIndex];

			if (problem || !source) {
				return problem ?? "not-found";
			}

			const id = getNextPlaceId(items);
			await this.writeFile({
				...data,
				items: [
					...items,
					applyFieldChanges({ ...structuredClone(source), id }, input),
				],
			});
			Logger.info(`TravelService: copyItem: Copied place ${sourceId} to ${id}`);
			return id;
		});
	}

	public async deleteItem(id: number): Promise<PlaceChangeResult> {
		return this.withWriteLock(async () => {
			const data = await this.readFile();
			const items = data.items ?? [];
			const { index, problem } = locatePlace(items, id);

			if (problem) {
				return problem;
			}

			await this.writeFile({ ...data, items: items.toSpliced(index, 1) });
			Logger.info(`TravelService: deleteItem: Deleted place ${id}`);
			return "done";
		});
	}

	public async getAllItems(): Promise<Places> {
		Logger.info(`TravelService: getAllItems called`);

		try {
			const data = await this.readFile();
			const sortedItems: Place[] = (data.items ?? []).toSorted(
				(a: Place, b: Place) => a.name.localeCompare(b.name),
			);
			return { items: sortedItems, metadata: data.metadata };
		} catch (error) {
			Logger.error(`TravelService: getAllItems --> Error: ${String(error)}`);
			throw error;
		}
	}

	/**
	 * Gets all places with enriched image data from images.json
	 * @returns Places with full image details
	 */
	public async getPlacesWithImages(): Promise<Places> {
		Logger.info(`TravelService: getPlacesWithImages called`);

		try {
			const placesData = await this.readFile();
			Logger.info(
				`TravelService: Loaded ${placesData.items?.length ?? 0} places`,
			);

			const imagesService = getImagesService();
			const imagesResult = await imagesService.getItems();
			const imagesData = imagesResult.items ?? [];
			Logger.info(`TravelService: Loaded ${imagesData.length} images`);

			if (imagesData.length === 0) {
				Logger.warn(
					"TravelService: getPlacesWithImages -> No images data available",
				);
				return placesData;
			}

			// Create a map of image IDs to full image objects for quick lookup
			const imageMap = new Map(imagesData.map((img) => [img.id, img] as const));

			// Enrich places with full image data
			const enrichedItems = (placesData.items ?? []).map((place) => {
				if (!place.images || place.images.length === 0) {
					return place;
				}

				// Map each image reference to its full data from images.json
				// Filter to only include images with type = 'primary'
				const enrichedImages = place.images
					.filter((imgRef) => imgRef.role === "primary")
					.map((imgRef) => {
						const fullImageData = imageMap.get(imgRef.id);
						if (!fullImageData) {
							Logger.warn(
								`TravelService: Image ${imgRef.id} not found in images.json`,
							);
							return null;
						}

						return {
							...imgRef,
							alt: fullImageData.alt,
							src: fullImageData.src,
							title: fullImageData.title,
						};
					})
					.filter((img) => img !== null);

				return {
					...place,
					images: enrichedImages,
				};
			});

			const sortedItems = enrichedItems.toSorted((a: Place, b: Place) =>
				a.name.localeCompare(b.name),
			);

			Logger.info(
				`TravelService: Returning ${sortedItems.length} enriched places`,
			);
			return { items: sortedItems, metadata: placesData.metadata };
		} catch (error) {
			Logger.error(
				`TravelService: getPlacesWithImages --> Error: ${String(error)}`,
			);
			throw error;
		}
	}

	/**
	Applies the edited fields to a stored place, keeping fields not edited.
	*/
	public async updateItem(
		id: number,
		input: PlaceInput,
	): Promise<PlaceChangeResult> {
		return this.withWriteLock(async () => {
			const data = await this.readFile();
			const items = data.items ?? [];
			const { index, problem } = locatePlace(items, id);
			const existing = items[index];

			if (problem || !existing) {
				return problem ?? "not-found";
			}

			const updatedItems = items.with(
				index,
				applyFieldChanges(existing, input),
			);
			await this.writeFile({ ...data, items: updatedItems });
			Logger.info(`TravelService: updateItem: Updated place ${id}`);
			return "done";
		});
	}
}
