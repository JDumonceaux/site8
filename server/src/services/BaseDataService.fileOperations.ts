import type { CacheManager } from "./CacheManager.js";
import type { ErrorHandler } from "./ErrorHandler.js";

type BaseDataFileDeps<T> = {
	cacheManager: CacheManager<T>;
	errorHandler: ErrorHandler;
	filePath: string;
	fileService: {
		readFile: <TData>(filePath: string) => Promise<TData>;
		writeFile: (data: unknown, filePath: string) => Promise<boolean>;
	};
};

export const readCachedDataFile = async <T>(
	deps: BaseDataFileDeps<T>,
): Promise<T> => {
	try {
		const cachedData = deps.cacheManager.get();
		if (cachedData) {
			return cachedData;
		}

		deps.errorHandler.info(`Reading file from ${deps.filePath}`);
		const data = await deps.fileService.readFile<T>(deps.filePath);

		if (!data) {
			throw new Error("File data is undefined or null");
		}

		deps.cacheManager.set(data);
		deps.errorHandler.info("Successfully loaded data");
		return data;
	} catch (error) {
		return deps.errorHandler.handle(error, `reading file at ${deps.filePath}`);
	}
};

export const writeCachedDataFile = async <T>(
	deps: BaseDataFileDeps<T>,
	data: T,
): Promise<void> => {
	try {
		await deps.fileService.writeFile(data, deps.filePath);
		deps.cacheManager.invalidate();
		deps.errorHandler.info(`Successfully wrote data to ${deps.filePath}`);
	} catch (error) {
		deps.errorHandler.handle(error, `writing file at ${deps.filePath}`);
	}
};
