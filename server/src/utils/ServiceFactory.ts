/**
 * Service Container - Manages service instances with dependency injection
 *
 * This container automatically handles service instantiation and dependency resolution.
 * Services are lazily instantiated on first request and cached for reuse.
 */
// NOTE: This file intentionally imports feature service implementations.
// The service factory is the centralized instantiation point for all services,
// and disabling import/no-restricted-paths here maintains architectural intent.

import { ImageService } from "../feature/image/ImageService.js";
import { ImagesApiService } from "../feature/images/ImagesApiService.js";
// NOTE: This is the correct format.  GPT 5.0 fixes are incorrect.
import { ImagesFileService } from "../feature/images/ImagesFileService.js";
import { ImagesService } from "../feature/images/ImagesService.js";
import { ThumbnailService } from "../feature/images/ThumbnailService.js";
import { MenuService } from "../feature/menu/MenuService.js";
import { PageFileService } from "../feature/page/PageFileService.js";
import { PagesService } from "../feature/pages/PagesService.js";
import { TestService } from "../feature/test/TestService.js";
import { TestsGroupsService } from "../feature/tests/TestsGroupsService.js";
import { TestsSectionsService } from "../feature/tests/TestsSectionsService.js";
import { TestsService } from "../feature/tests/TestsService.js";
import { PlacesMenuService } from "../feature/travel/PlacesMenuService.js";
import { TravelService } from "../feature/travel/TravelService.js";
import { FileService } from "../lib/filesystem/FileService.js";
import { GenericService } from "../lib/generic/GenericService.js";

/**
 * Service container that manages singleton instances
 */
class ServiceContainer {
	private readonly services = new Map<string, unknown>();

	public getFileService(): FileService {
		return this.getOrCreate("FileService", () => new FileService());
	}

	public getGenericService(): GenericService {
		return this.getOrCreate("GenericService", () => new GenericService());
	}

	public getImagesApiService(): ImagesApiService {
		return this.getOrCreate(
			"ImagesApiService",
			() =>
				new ImagesApiService(
					this.getFileService(),
					this.getImagesFileService(),
					this.getImagesService(),
				),
		);
	}

	public getImageService(): ImageService {
		return this.getOrCreate("ImageService", () => new ImageService());
	}

	public getImagesFileService(): ImagesFileService {
		return this.getOrCreate("ImagesFileService", () => new ImagesFileService());
	}

	public getImagesService(): ImagesService {
		return this.getOrCreate("ImagesService", () => new ImagesService());
	}

	public getMenuService(): MenuService {
		return this.getOrCreate(
			"MenuService",
			() => new MenuService(this.getPagesService()),
		);
	}

	public getPageFileService(): PageFileService {
		return this.getOrCreate("PageFileService", () => new PageFileService());
	}

	public getPagesService(): PagesService {
		return this.getOrCreate("PagesService", () => new PagesService());
	}

	public getPlacesMenuService(): PlacesMenuService {
		return this.getOrCreate(
			"PlacesMenuService",
			() => new PlacesMenuService(this.getTravelService()),
		);
	}

	public getTestService(): TestService {
		return this.getOrCreate("TestService", () => new TestService());
	}

	public getTestsGroupsService(): TestsGroupsService {
		return this.getOrCreate(
			"TestsGroupsService",
			() => new TestsGroupsService(),
		);
	}

	public getTestsSectionsService(): TestsSectionsService {
		return this.getOrCreate(
			"TestsSectionsService",
			() => new TestsSectionsService(),
		);
	}

	public getTestsService(): TestsService {
		return this.getOrCreate("TestsService", () => new TestsService());
	}

	public getThumbnailService(): ThumbnailService {
		return this.getOrCreate("ThumbnailService", () => new ThumbnailService());
	}

	public getTravelService(): TravelService {
		return this.getOrCreate("TravelService", () => new TravelService());
	}

	/**
	 * Gets or creates a service instance
	 */
	private getOrCreate<T>(key: string, factory: () => T): T {
		if (!this.services.has(key)) {
			this.services.set(key, factory());
		}
		return this.services.get(key) as T;
	}
}

// Global container instance
const container = new ServiceContainer();

// Export factory functions for backward compatibility
export const getFileService = (): FileService => container.getFileService();
export const getGenericService = (): GenericService =>
	container.getGenericService();
export const getImageService = (): ImageService => container.getImageService();
export const getImagesFileService = (): ImagesFileService =>
	container.getImagesFileService();
export const getImagesApiService = (): ImagesApiService =>
	container.getImagesApiService();
export const getImagesService = (): ImagesService =>
	container.getImagesService();
export const getMenuService = (): MenuService => container.getMenuService();
export const getPageFileService = (): PageFileService =>
	container.getPageFileService();
export const getPagesService = (): PagesService => container.getPagesService();
export const getPlacesMenuService = (): PlacesMenuService =>
	container.getPlacesMenuService();
export const getTestService = (): TestService => container.getTestService();
export const getTestsService = (): TestsService => container.getTestsService();
export const getTestsGroupsService = (): TestsGroupsService =>
	container.getTestsGroupsService();
export const getTestsSectionsService = (): TestsSectionsService =>
	container.getTestsSectionsService();
export const getThumbnailService = (): ThumbnailService =>
	container.getThumbnailService();
export const getTravelService = (): TravelService =>
	container.getTravelService();
