import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Request, Response } from "express";
import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

import FilePath from "../../lib/filesystem/FilePath.js";
import { addItem } from "./addItem.js";
import { deleteItem } from "./deleteItem.js";
import { getItem } from "./getItem.js";
import { updateItem } from "./updateItem.js";

// Every file these tests write is in this folder, never in the real data.
const dataDir = mkdtempSync(path.join(tmpdir(), "site8-tests-"));
const testsFile = path.join(dataDir, "tests.json");
const FILE = JSON.stringify({
	groups: [{ id: 1, name: "Forms", sectionId: 1 }],
	items: [{ groupId: 1, id: 5, name: "Labels" }],
	metadata: { title: "Tests" },
	sections: [{ id: 1, name: "HTML" }],
});

type Handler = (req: Request, res: Response) => Promise<void>;

const statusOf = async (
	handler: Handler,
	id: string,
	body?: unknown,
): Promise<number> => {
	let result = 0;
	const res = {
		json: () => res,
		sendStatus: (code: number) => {
			result = code;
			return res;
		},
		status: (code: number) => {
			result = code;
			return res;
		},
	};
	await handler(
		{ body, params: { id } } as unknown as Request,
		res as unknown as Response,
	);
	return result;
};

const change = (groupId: number): unknown => ({
	groupId,
	item: { name: "Renamed" },
});

const HANDLERS: [string, Handler, unknown][] = [
	["get", getItem, undefined],
	["add", addItem, change(1)],
	["update", updateItem, change(1)],
	["delete", deleteItem, undefined],
];

beforeAll(() => {
	vi.spyOn(FilePath, "getDataDirAbsolute").mockReturnValue(
		dataDir.replaceAll("\\", "/"),
	);
});

beforeEach(() => {
	writeFileSync(testsFile, FILE);
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(dataDir, { force: true, recursive: true });
});

describe("test handlers", () => {
	it.each(HANDLERS)(
		"answers 200 to %s a test",
		async (_name, handler, body) => {
			await expect(statusOf(handler, "5", body)).resolves.toBe(200);
		},
	);

	it.each(HANDLERS.filter(([name]) => name !== "add"))(
		"answers 404 to %s a test that does not exist",
		async (_name, handler, body) => {
			await expect(statusOf(handler, "99", body)).resolves.toBe(404);
			expect(readFileSync(testsFile, "utf8")).toBe(FILE);
		},
	);

	it.each([
		["add", addItem],
		["update", updateItem],
	])(
		"answers 400 to %s with a group that does not exist",
		async (_name, handler) => {
			await expect(statusOf(handler, "5", change(99))).resolves.toBe(400);
			expect(readFileSync(testsFile, "utf8")).toBe(FILE);
		},
	);

	it.each(HANDLERS)(
		"answers 500 to %s when the file cannot be read",
		async (_name, handler, body) => {
			writeFileSync(testsFile, "{");

			await expect(statusOf(handler, "5", body)).resolves.toBe(500);
		},
	);

	it.each(HANDLERS)(
		"answers 500 to %s when the file has no tests",
		async (_name, handler, body) => {
			writeFileSync(testsFile, JSON.stringify({ metadata: { title: "" } }));

			await expect(statusOf(handler, "5", body)).resolves.toBe(500);
		},
	);
});
