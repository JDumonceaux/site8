/**
 * Interface for data services that manage JSON data files.
 * Provides abstraction for dependency injection and testing.
 *
 * @template T - The data type this service manages
 */
export type IDataService<T> = {
	/**
	 * Gets all items from the data file
	 * @returns The data from the file
	 */
	getItems: () => Promise<T>;
};
