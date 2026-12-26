import { mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";

import FilePath from "./FilePath.js";
import { FileService } from "./FileService.js";

// Every file these tests write is in this folder, never in the real data.
const dataDir = mkdtempSync(path.join(tmpdir(), "site8-files-"));
const filePath = path.join(dataDir, "items.json");
const service = new FileService();
// Enough saves to overlap many reads, and well inside the 5 second limit.
const LAST_VERSION = 10;

type Saved = { readonly items: readonly string[]; readonly version: number };

const makeData = (version: number): Saved => ({
	items: Array.from({ length: 20_000 }, (_, index) => `item ${index}`),
	version,
});

beforeAll(() => {
	vi.spyOn(FilePath, "getDataDirAbsolute").mockReturnValue(dataDir);
});

beforeEach(() => {
	writeFileSync(filePath, JSON.stringify(makeData(0)));
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(dataDir, { force: true, recursive: true });
});

it("never lets a read see a half-written file", async () => {
	let isWriting = true;
	const readUntilWritten = async (): Promise<number> => {
		const saved = await service.readFile<Saved>(filePath);
		expect(saved.items).toHaveLength(20_000);
		return isWriting ? 1 + (await readUntilWritten()) : 1;
	};
	const readers = [readUntilWritten(), readUntilWritten()];
	const writeVersions = async (version: number): Promise<void> => {
		await service.writeFile(makeData(version), filePath);
		if (version < LAST_VERSION) {
			await writeVersions(version + 1);
		}
	};

	try {
		await writeVersions(1);
	} finally {
		isWriting = false;
	}
	const reads = await Promise.all(readers);

	expect(Math.min(...reads)).toBeGreaterThan(1);
	await expect(service.readFile<Saved>(filePath)).resolves.toMatchObject({
		version: LAST_VERSION,
	});
});

it("leaves no temporary file behind", async () => {
	await service.writeFile(makeData(1), filePath);

	expect(readdirSync(dataDir)).toStrictEqual(["items.json"]);
});
