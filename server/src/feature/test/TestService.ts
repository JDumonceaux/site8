import type { TestFile, TestFileItem, TestInput } from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";
import { Logger } from "../../utils/logger.js";
import { getFileService } from "../../utils/ServiceFactory.js";

import {
	addItemToFile,
	buildUpdatedItem,
	findItemIndex,
	hasGroup,
	hasGroupsAndItems,
	removeItemFromFile,
	updateItemInFile,
} from "./testServiceHelpers.js";

/**
 * Service for managing individual test items
 */
export class TestService extends BaseDataService<TestFile> {
	public constructor() {
		super({
			filePath: FilePath.getDataDir("tests.json"),
		});
	}

	/**
	 * Adds a test to a group
	 * @returns The new test's id, or "group-not-found"
	 */
	public async addItem(
		itemData: Omit<TestFileItem, "groupId" | "id">,
		groupId: number,
	): Promise<"group-not-found" | number> {
		return this.withWriteLock(async () => {
			const testFile = await this.loadTestFile();

			if (!hasGroup(testFile, groupId)) {
				return "group-not-found";
			}

			const { file, newId } = addItemToFile(testFile, itemData, groupId);
			await this.saveTestFile(file);
			Logger.info(`TestService: addItem: Added item ${newId}`);
			return newId;
		});
	}

	public async deleteItem(itemId: number): Promise<"done" | "not-found"> {
		return this.withWriteLock(async () => {
			const updatedTestFile = removeItemFromFile(
				await this.loadTestFile(),
				itemId,
			);

			if (!updatedTestFile) {
				return "not-found";
			}

			await this.saveTestFile(updatedTestFile);
			Logger.info(`TestService: deleteItem: Deleted item ${itemId}`);
			return "done";
		});
	}

	public async getItem(itemId: number): Promise<TestFileItem | undefined> {
		const { items } = await this.loadTestFile();
		return items.find((item) => item.id === itemId);
	}

	/**
	 * Applies the edited fields to a test and moves it if the group changed
	 */
	public async updateItem(
		itemId: number,
		updatedData: TestInput,
		newGroupId: number,
	): Promise<"done" | "group-not-found" | "not-found"> {
		return this.withWriteLock(async () => {
			const testFile = await this.loadTestFile();
			const itemIndex = findItemIndex(testFile, itemId);
			const existingItem = testFile.items[itemIndex];

			if (!existingItem) {
				return "not-found";
			}

			if (!hasGroup(testFile, newGroupId)) {
				return "group-not-found";
			}

			await this.saveTestFile(
				updateItemInFile(
					testFile,
					itemIndex,
					buildUpdatedItem(existingItem, updatedData, newGroupId),
				),
			);
			Logger.info(`TestService: updateItem: Updated item ${itemId}`);
			return "done";
		});
	}

	private async loadTestFile(): Promise<TestFile> {
		const fileService = getFileService();
		const testFile = await fileService.readFile<TestFile>(
			FilePath.getDataDir("tests.json"),
		);
		if (!hasGroupsAndItems(testFile)) {
			throw new Error("tests.json has no groups or items");
		}
		return testFile;
	}

	private async saveTestFile(testFile: TestFile): Promise<void> {
		const fileService = getFileService();
		await fileService.writeFile(testFile, FilePath.getDataDir("tests.json"));
		this.invalidateCache();
	}
}
