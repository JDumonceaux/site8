import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import type { Image, ImageFile } from "@site8/shared";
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
import { getCurrentYear } from "../../utils/constants.js";
import { getImagesApiService } from "../../utils/ServiceFactory.js";
import { moveItems } from "../images/moveItems.js";
import { addItem } from "./addItem.js";
import { identifyItem } from "./identifyItem.js";
import { updateItem } from "./updateItem.js";

// Every file these tests write is in this folder, never in the real data.
const root = mkdtempSync(path.join(tmpdir(), "site8-images-"));
const dataDir = path.join(root, "data").replaceAll("\\", "/");
const imageDir = path.join(root, "images").replaceAll("\\", "/");
const year = String(getCurrentYear());

const call = async (
	handler: unknown,
	body: unknown,
): Promise<{ body: unknown; status: number }> => {
	type Handler = (req: Request, res: Response<never>) => Promise<void>;
	const result = { body: undefined as unknown, status: 200 };
	const res = {
		json: (value: unknown) => {
			result.body = value;
			return res;
		},
		setTimeout: () => res,
		status: (code: number) => {
			result.status = code;
			return res;
		},
	};
	await (handler as Handler)(
		{ body, setTimeout: () => undefined } as unknown as Request,
		res as unknown as Response<never>,
	);
	return result;
};

const readRecords = (): Image[] =>
	(
		JSON.parse(readFileSync(path.join(dataDir, "images.json"), "utf8")) as {
			items: Image[];
		}
	).items;

const listImages = async (): Promise<ImageFile[]> =>
	(await getImagesApiService().getAllItems()).items ?? [];

beforeAll(() => {
	vi.spyOn(FilePath, "getDataDirAbsolute").mockReturnValue(dataDir);
	vi.spyOn(FilePath, "getImageDirAbsolute").mockReturnValue(imageDir);
});

beforeEach(() => {
	rmSync(dataDir, { force: true, recursive: true });
	rmSync(imageDir, { force: true, recursive: true });
	mkdirSync(dataDir, { recursive: true });
	for (const [folder, file] of [
		[`${year}/landscapes`, "Hill.JPG"],
		[`${year}/landscapes`, "no_title.jpg"],
		["2024", "shared_name.jpg"],
		["sort", "shared_name.jpg"],
		["sort", "only_here.jpg"],
	] as const) {
		mkdirSync(path.join(imageDir, folder), { recursive: true });
		writeFileSync(path.join(imageDir, folder, file), folder);
	}
	writeFileSync(
		path.join(dataDir, "images.json"),
		JSON.stringify({
			items: [
				{
					fileName: "hill.jpg",
					folder: `${year}/landscapes`,
					id: 1,
					title: "The hill",
				},
				{ fileName: "shared_name.jpg", folder: "2024", id: 2, title: "Old" },
				{ fileName: "no_title.jpg", folder: `${year}/landscapes`, id: 3 },
			],
			metadata: { title: "Images" },
		}),
	);
});

afterAll(() => {
	vi.restoreAllMocks();
	rmSync(root, { force: true, recursive: true });
});

describe("listing images", () => {
	it("matches a record whose name differs from the file only by case", async () => {
		const images = await listImages();

		expect(images.find((image) => image.fileName === "Hill.JPG")).toMatchObject(
			{ id: 1, title: "The hill" },
		);
	});

	it("matches a record to the file in its own folder", async () => {
		const images = await listImages();
		const matched = images.filter(
			(image) => image.fileName === "shared_name.jpg" && image.id === 2,
		);

		expect(matched.map((image) => image.folder)).toStrictEqual(["2024"]);
	});

	it("says when the title was made from the file name", async () => {
		const images = await listImages();
		const isGenerated = (fileName: string): boolean | undefined =>
			images.find((image) => image.fileName === fileName)?.isTitleGenerated;

		expect(isGenerated("no_title.jpg")).toBe(true);
		expect(isGenerated("Hill.JPG")).toBeUndefined();
	});

	it("lists only files a browser can show as an image", async () => {
		for (const fileName of ["clip.mov", "notes.txt", "phone.HEIC", "a.WebP"]) {
			writeFileSync(path.join(imageDir, "sort", fileName), "");
		}
		const names = (await listImages()).map((image) => image.fileName);

		expect(names).toContain("a.WebP");
		expect(names).not.toContain("clip.mov");
		expect(names).not.toContain("notes.txt");
		expect(names).not.toContain("phone.HEIC");
	});
});

describe("updating an image", () => {
	it("renames the file when only the case changes", async () => {
		const { status } = await call(updateItem, {
			src: `/images/${year}/landscapes/Hill.JPG`,
			targetFileName: "hill.jpg",
		});
		const images = await listImages();

		expect(status).toBe(200);
		expect(readdirSync(path.join(imageDir, year, "landscapes"))).toContain(
			"hill.jpg",
		);
		expect(images.find((image) => image.id === 1)?.fileName).toBe("hill.jpg");
	});

	it("does not add a title the request leaves out", async () => {
		await call(updateItem, {
			description: "Seen from the road",
			src: `/images/${year}/landscapes/no_title.jpg`,
			targetFileName: "no_title.jpg",
		});

		expect(readRecords().find((record) => record.id === 3)).toStrictEqual({
			description: "Seen from the road",
			fileName: "no_title.jpg",
			folder: `${year}/landscapes`,
			id: 3,
		});
	});

	it("answers 400 for a folder that does not exist", async () => {
		const { body, status } = await call(updateItem, {
			src: `/images/${year}/landscapes/Hill.JPG`,
			targetFileName: "Hill.JPG",
			targetFolder: "Nowhere",
		});

		expect(status).toBe(400);
		expect(body).toStrictEqual({ error: "Target folder not found" });
	});

	it.each(["a:b.jpg", "what?.jpg", "a*b.jpg", "tab\tname.jpg", "name.jpg."])(
		"answers 400 for %j, a name Windows cannot store",
		async (targetFileName) => {
			const { status } = await call(updateItem, {
				src: `/images/${year}/landscapes/Hill.JPG`,
				targetFileName,
			});

			expect(status).toBe(400);
			expect(readdirSync(path.join(imageDir, year, "landscapes"))).toContain(
				"Hill.JPG",
			);
		},
	);

	it("rejects fields it does not know, and saves nothing", async () => {
		const before = readRecords();
		const { status } = await call(updateItem, {
			src: `/images/${year}/landscapes/Hill.JPG`,
			targetFileName: "Hill.JPG",
			titel: "Typo",
		});

		expect(status).toBe(400);
		expect(readRecords()).toStrictEqual(before);
	});
});

describe("requests for something that is not an image file", () => {
	it("skips a missing file and still moves the others", async () => {
		const { body, status } = await call(moveItems, {
			imageSrcs: [
				"/images/2024/shared_name.jpg",
				"/images/2024/missing.jpg",
				"/images/sort/only_here.jpg",
			],
			targetFolder: "Landscapes",
		});

		expect(status).toBe(200);
		expect(body).toStrictEqual({
			movedCount: 2,
			ok: true,
			skippedSrcs: ["/images/2024/missing.jpg"],
		});
		expect(readdirSync(path.join(imageDir, year, "landscapes"))).toContain(
			"only_here.jpg",
		);
	});

	it("does not move a whole folder", async () => {
		const { body } = await call(moveItems, {
			imageSrcs: ["/images/2024"],
			targetFolder: "Landscapes",
		});

		expect(body).toMatchObject({
			movedCount: 0,
			skippedSrcs: ["/images/2024"],
		});
		expect(readdirSync(imageDir)).toContain("2024");
	});

	it("does not rename a whole folder", async () => {
		const { status } = await call(updateItem, {
			src: "/images/2024",
			targetFileName: "renamed",
		});

		expect(status).toBe(404);
		expect(readdirSync(imageDir)).toContain("2024");
	});

	it("does not add a record for a missing file", async () => {
		const before = readRecords();
		const { status } = await call(updateItem, {
			src: "/images/2024/missing.jpg",
			targetFileName: "missing.jpg",
			title: "Missing",
		});

		expect(status).toBe(404);
		expect(readRecords()).toStrictEqual(before);
	});

	it.each([
		["move", moveItems, undefined],
		["move", moveItems, { imageSrcs: [5], targetFolder: "Landscapes" }],
		["identify", identifyItem, undefined],
		["identify", identifyItem, { src: 5 }],
	])(
		"answers 400 to %s for a bad body",
		async (_name, handler, requestBody) => {
			const { status } = await call(handler, requestBody);

			expect(status).toBe(400);
		},
	);
});

describe("moving and adding images", () => {
	it("answers 400 when the target folder does not exist", async () => {
		const { status } = await call(moveItems, {
			imageSrcs: ["/images/2024/shared_name.jpg"],
			targetFolder: "Nowhere",
		});

		expect(status).toBe(400);
	});

	it("rejects an entry with unknown fields, and saves nothing", async () => {
		const before = readRecords();
		const { status } = await call(addItem, {
			entry: { fileName: "new.jpg", folder: "2024", id: 1 },
		});

		expect(status).toBe(400);
		expect(readRecords()).toStrictEqual(before);
	});
});
