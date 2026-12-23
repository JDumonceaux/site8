import path from "node:path";

// The last queued change for each file. Each entry resolves when that change
// ends, even if it failed, so one failed change never blocks the next.
const queues = new Map<string, Promise<undefined>>();

// Windows paths ignore case, and the data files are only ever named in one
// spelling, so lowercasing costs nothing and avoids two locks for one file.
const toKey = (filePath: string): string =>
	path.resolve(filePath).toLowerCase();

/**
Runs `change` once every earlier change to the same file has finished.

Wrap the whole read, change and write in it. Two requests that each read a
data file, change it and write it back would otherwise both read the same
contents, and the second write would drop the first one's change.
*/
export const withFileLock = async <T>(
	filePath: string,
	change: () => Promise<T>,
): Promise<T> => {
	const key = toKey(filePath);
	const previous = queues.get(key) ?? Promise.resolve(undefined);
	const { promise: done, resolve: release } =
		Promise.withResolvers<undefined>();
	queues.set(key, done);

	try {
		await previous;
		return await change();
	} finally {
		release(undefined);
		if (queues.get(key) === done) {
			queues.delete(key);
		}
	}
};
