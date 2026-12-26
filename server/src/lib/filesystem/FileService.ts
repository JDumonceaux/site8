import { randomUUID } from "node:crypto";
import { realpathSync } from "node:fs";
import { readFile, rename, rm, writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

import * as v from "valibot";

import { Logger } from "../../utils/logger.js";

import FilePath from "./FilePath.js";
import { withFileLock } from "./fileLock.js";

const BUSY_CODES = new Set(["EACCES", "EBUSY", "EPERM"]);
const RENAME_ATTEMPTS = 5;
const RENAME_RETRY_MS = 50;

/**
 * Lets one read or replacement of a file run at a time, because Windows does
 * not replace a file that is open. This is a separate lock from the one that
 * callers hold for a whole read, change and write.
 */
const withFileAccess = async <T>(
	filePath: string,
	access: () => Promise<T>,
): Promise<T> => withFileLock(`${filePath}.access`, access);

/**
 * Renames a file over another one. On Windows this fails for a moment while
 * another program, such as an editor or a virus scanner, has the target open.
 */
const replaceFile = async (
	source: string,
	target: string,
	attemptsLeft = RENAME_ATTEMPTS,
): Promise<void> => {
	try {
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- writeFile has checked that the target is in the data folder
		await rename(source, target);
	} catch (error) {
		const { code = "" } = error as NodeJS.ErrnoException;
		if (attemptsLeft <= 1 || !BUSY_CODES.has(code)) {
			throw error;
		}
		await delay(RENAME_RETRY_MS);
		await replaceFile(source, target, attemptsLeft - 1);
	}
};

export class FileService {
	public async readFile<T>(
		filePath: string,
		schema?: v.BaseSchema<unknown, T, v.BaseIssue<unknown>>,
	): Promise<T> {
		try {
			// Validate path is within allowed directory
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync -- Need to validate path
			const resolvedPath = realpathSync(filePath);
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync -- Literal empty string
			const allowedDir = realpathSync(FilePath.getDataDir(""));

			if (!resolvedPath.startsWith(allowedDir)) {
				throw new Error("Access denied: Invalid file path");
			}

			let data = await withFileAccess(resolvedPath, async () =>
				// eslint-disable-next-line security/detect-non-literal-fs-filename -- Path validated above
				readFile(resolvedPath, { encoding: "utf8" }),
			);

			// Remove BOM if present
			if (data.codePointAt(0) === 0xfe_ff) {
				data = data.slice(1);
			}

			const parsed: unknown = JSON.parse(data);
			return schema == null ? (parsed as T) : v.parse(schema, parsed);
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : String(error);
			Logger.error(`FileService: readFile -> ${errorMessage}`);
			throw new Error(`Read file failed. Error: ${errorMessage}`, {
				cause: error,
			});
		}
	}

	public async writeFile(data: unknown, filePath: string): Promise<boolean> {
		try {
			Logger.info(`FileService: writeFile -> ${filePath}`);

			// Validate path is within allowed directory
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync -- Need to validate path
			const resolvedPath = realpathSync(filePath);
			// eslint-disable-next-line security/detect-non-literal-fs-filename, n/no-sync -- Literal empty string
			const allowedDir = realpathSync(FilePath.getDataDir(""));

			if (!resolvedPath.startsWith(allowedDir)) {
				throw new Error("Access denied: Invalid file path");
			}

			// Written to a temporary file first, so a read or a crash during the
			// write never finds a half-written data file.
			const temporaryPath = `${resolvedPath}.${randomUUID()}.tmp`;
			try {
				// eslint-disable-next-line security/detect-non-literal-fs-filename -- Path validated above
				await writeFile(temporaryPath, JSON.stringify(data, null, 2), {
					encoding: "utf8",
				});
				await withFileAccess(resolvedPath, async () =>
					replaceFile(temporaryPath, resolvedPath),
				);
			} finally {
				await rm(temporaryPath, { force: true });
			}
			return true;
		} catch (error) {
			const errorMessage =
				error instanceof Error ? error.message : String(error);
			Logger.error(`FileService: writeFile -> Error: ${errorMessage}`);
			throw new Error(`Write file failed. Error: ${errorMessage}`, {
				cause: error,
			});
		}
	}
}
