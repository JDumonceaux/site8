import { withFileLock } from "../lib/filesystem/fileLock.js";
import { getFileService } from "../utils/ServiceFactory.js";
import {
	readDataFile,
	writeDataFile,
} from "./BaseDataService.fileOperations.js";
import { deriveServiceName } from "./BaseDataService.naming.js";
import { ErrorHandler } from "./ErrorHandler.js";
import type { IDataService } from "./IDataService.js";

/**
 * Configuration options for BaseDataService
 */
type BaseDataServiceConfig = {
	/**
	Full file path to read/write
	*/
	filePath: string;
	/**
	Service name for logging (default: derived from filePath)
	*/
	serviceName?: string;
};

/**
 * Base service for reading and writing a JSON data file.
 * Provides error handling, logging and a write lock.
 *
 * @template T - The data type this service manages
 */
export abstract class BaseDataService<T> implements IDataService<T> {
	private readonly errorHandler: ErrorHandler;
	private readonly filePath: string;
	private readonly fileService: ReturnType<typeof getFileService>;

	protected constructor(config: BaseDataServiceConfig) {
		this.filePath = config.filePath;
		this.fileService = getFileService();

		const serviceName = deriveServiceName(
			config.filePath,
			this.constructor.name,
			config.serviceName,
		);

		this.errorHandler = new ErrorHandler({ serviceName });
	}

	/**
	 * Gets all items from the data file
	 * @returns The data from the file or undefined on error
	 */
	public async getItems(): Promise<T> {
		this.errorHandler.info("getItems");

		try {
			const parsedData = await this.readFile();
			this.errorHandler.info("Successfully retrieved items");
			return parsedData;
		} catch (error) {
			const operation =
				error instanceof SyntaxError ? "parsing JSON" : "reading items";
			return this.errorHandler.handle(error, operation);
		}
	}

	// ============================================================================
	// File Operations
	// ============================================================================

	/**
	 * Reads data from file
	 * @returns The data from the file
	 * @throws Error if the read fails
	 */
	protected async readFile(): Promise<T> {
		return readDataFile({
			errorHandler: this.errorHandler,
			filePath: this.filePath,
			fileService: this.fileService,
		});
	}

	/**
	 * Runs a read, change and write of this service's file once earlier
	 * changes to the same file have finished, so none of them is lost
	 * @param change - The whole read, change and write
	 */
	protected async withWriteLock<R>(change: () => Promise<R>): Promise<R> {
		return withFileLock(this.filePath, change);
	}

	/**
	 * Writes data to file
	 * @param data - Data to write
	 * @throws Error if the write fails
	 */
	protected async writeFile(data: T): Promise<void> {
		await writeDataFile(
			{
				errorHandler: this.errorHandler,
				filePath: this.filePath,
				fileService: this.fileService,
			},
			data,
		);
	}
}
