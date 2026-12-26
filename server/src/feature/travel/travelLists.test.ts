import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Request, Response } from "express";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import FilePath from "../../lib/filesystem/FilePath.js";
import { getItems as getMenus } from "../menu/getItems.js";
import { getItems } from "./getItems.js";
import { getMenu } from "./getMenu.js";

const root = mkdtempSync(path.join(tmpdir(), "site8-travel-"));
const placesFile = path.join(root, "places.json");

type Handler = (req: Request, res: Response<never>) => Promise<void>;

const call = async (
	handler: unknown,
): Promise<{ body: unknown; status: number }> => {
	const result = { body: undefined as unknown, status: 200 };
	const res = {
		json: (value: unknown) => {
			result.body = value;
			return res;
		},
		sendStatus: (code: number) => {
			result.status = code;
			return res;
		},
		status: (code: number) => {
			result.status = code;
			return res;
		},
	};
	await (handler as Handler)({} as Request, res as unknown as Response<never>);
	return result;
};

const writePlaces = (contents: string): void => {
	writeFileSync(placesFile, contents);
};

const EMPTY_FILE = JSON.stringify({ items: [], metadata: { title: "x" } });

beforeAll(() => {
	const dataDir = root.replaceAll("\\", "/");
	vi.spyOn(FilePath, "getDataDirAbsolute").mockReturnValue(dataDir);
	vi.spyOn(FilePath, "getImageDirAbsolute").mockReturnValue(
		dataDir + "/images",
	);
	mkdirSync(path.join(root, "images"));
	writeFileSync(path.join(root, "images.json"), EMPTY_FILE);
	writeFileSync(path.join(root, "pages.json"), EMPTY_FILE);
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(root, { force: true, recursive: true });
});

describe("empty lists", () => {
	it.each([
		["places", getItems],
		["the travel menu", getMenu],
		["the main menu", getMenus],
	])("answers 200 with an empty list for %s", async (_label, handler) => {
		writePlaces(EMPTY_FILE);

		const { body, status } = await call(handler);

		expect(status).toBe(200);
		expect(body).toMatchObject({ items: [] });
	});
});

describe("unreadable places", () => {
	it.each([
		["places", getItems],
		["the travel menu", getMenu],
	])("answers 500 for %s instead of looking empty", async (_label, handler) => {
		writePlaces("{ not json");

		const { status } = await call(handler);

		expect(status).toBe(500);
		expect(readFileSync(placesFile, "utf8")).toBe("{ not json");
	});
});
