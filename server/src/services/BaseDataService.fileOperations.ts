import type { ErrorHandler } from "./ErrorHandler.js";

type BaseDataFileDeps = {
	errorHandler: ErrorHandler;
	filePath: string;
	fileService: {
		readFile: <TData>(filePath: string) => Promise<TData>;
		writeFile: (data: unknown, filePath: string) => Promise<boolean>;
	};
};

export const readDataFile = async <T>(deps: BaseDataFileDeps): Promise<T> => {
	try {
		deps.errorHandler.info(`Reading file from ${deps.filePath}`);
		const data = await deps.fileService.readFile<T>(deps.filePath);

		if (!data) {
			throw new Error("File data is undefined or null");
		}

		deps.errorHandler.info("Successfully loaded data");
		return data;
	} catch (error) {
		return deps.errorHandler.handle(error, `reading file at ${deps.filePath}`);
	}
};

export const writeDataFile = async (
	deps: BaseDataFileDeps,
	data: unknown,
): Promise<void> => {
	try {
		await deps.fileService.writeFile(data, deps.filePath);
		deps.errorHandler.info(`Successfully wrote data to ${deps.filePath}`);
	} catch (error) {
		deps.errorHandler.handle(error, `writing file at ${deps.filePath}`);
	}
};
