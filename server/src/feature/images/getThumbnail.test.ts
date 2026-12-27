import {
	mkdirSync,
	mkdtempSync,
	readdirSync,
	renameSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import express from "express";
import sharp from "sharp";
import {
	afterAll,
	beforeAll,
	beforeEach,
	describe,
	expect,
	it,
	vi,
} from "vitest";

import { imagesRouter } from "../../app/routes/imagesRouter.js";
import FilePath from "../../lib/filesystem/FilePath.js";
import { errorHandler } from "../../middleware/errorHandler.js";

// Every file these tests write is in this folder, never in the real images.
const root = mkdtempSync(path.join(tmpdir(), "site8-thumbnails-"));
const imageDir = path.join(root, "images").replaceAll("\\", "/");
// A folder that starts with a dot, like the real one.
const cacheDir = path.join(root, ".cache", "thumbnails").replaceAll("\\", "/");
let server: Server;

const makePhoto = async (
	width: number,
	height: number,
	background: string,
): Promise<Buffer> =>
	sharp({ create: { background, channels: 3, height, width } })
		.jpeg()
		.toBuffer();

const getThumbnail = async (
	source: string,
	headers: Record<string, string> = {},
): Promise<Response> => {
	const { port } = server.address() as AddressInfo;
	return fetch(
		`http://localhost:${String(port)}/thumbnail?src=${encodeURIComponent(source)}`,
		{ headers },
	);
};

const readSize = async (
	response: Response,
): Promise<{ format: string; height: number; width: number }> => {
	const { format, height, width } = await sharp(
		Buffer.from(await response.arrayBuffer()),
	).metadata();
	return { format, height, width };
};

beforeAll(async () => {
	vi.spyOn(FilePath, "getImageDirAbsolute").mockReturnValue(imageDir);
	vi.spyOn(FilePath, "getThumbnailDirAbsolute").mockReturnValue(cacheDir);
	const app = express();
	app.set("etag", false);
	app.use(imagesRouter);
	app.use(errorHandler);
	await new Promise<void>((resolve) => {
		server = app.listen(0, () => {
			resolve();
		});
	});
});

beforeEach(async () => {
	rmSync(imageDir, { force: true, recursive: true });
	rmSync(cacheDir, { force: true, recursive: true });
	mkdirSync(path.join(imageDir, "sort"), { recursive: true });
	writeFileSync(
		path.join(imageDir, "sort", "big photo.jpg"),
		await makePhoto(2000, 1500, "red"),
	);
});

afterAll(async () => {
	vi.restoreAllMocks();
	await new Promise((resolve) => {
		server.close(resolve);
	});
	rmSync(root, { force: true, recursive: true });
});

describe("image thumbnails", () => {
	it("shrinks a large photo to a small WebP file", async () => {
		const response = await getThumbnail("/images/sort/big photo.jpg");

		expect(response.status).toBe(200);
		expect(response.headers.get("content-type")).toBe("image/webp");
		expect(await readSize(response)).toStrictEqual({
			format: "webp",
			height: 360,
			width: 480,
		});
	});

	it("keeps a photo upright that the camera stored sideways", async () => {
		writeFileSync(
			path.join(imageDir, "sort", "sideways.jpg"),
			await sharp(await makePhoto(2000, 1000, "red"))
				.withMetadata({ orientation: 6 })
				.toBuffer(),
		);
		const { height, width } = await readSize(
			await getThumbnail("/images/sort/sideways.jpg"),
		);

		expect(height).toBe(width * 2);
	});

	it("does not enlarge a small image", async () => {
		writeFileSync(
			path.join(imageDir, "sort", "icon.jpg"),
			await makePhoto(20, 10, "red"),
		);

		expect(
			await readSize(await getThumbnail("/images/sort/icon.jpg")),
		).toMatchObject({ height: 10, width: 20 });
	});

	it("makes each thumbnail once, even for simultaneous requests", async () => {
		const source = "/images/sort/big photo.jpg";
		const responses = await Promise.all([
			getThumbnail(source),
			getThumbnail(source),
			getThumbnail(source),
		]);

		expect(responses.map(({ status }) => status)).toStrictEqual([
			200, 200, 200,
		]);
		expect(readdirSync(cacheDir)).toHaveLength(1);
	});

	it("answers 304 until the image changes", async () => {
		const source = "/images/sort/big photo.jpg";
		const etag = (await getThumbnail(source)).headers.get("etag") ?? "";
		// fetch adds "no-cache" to a request with this header unless told otherwise.
		const headers = { "Cache-Control": "max-age=0", "If-None-Match": etag };
		const unchanged = await getThumbnail(source, headers);
		writeFileSync(
			path.join(imageDir, "sort", "other.jpg"),
			await makePhoto(1000, 1000, "blue"),
		);
		renameSync(
			path.join(imageDir, "sort", "other.jpg"),
			path.join(imageDir, "sort", "big photo.jpg"),
		);
		const changed = await getThumbnail(source, headers);

		expect(unchanged.status).toBe(304);
		expect(changed.status).toBe(200);
		expect(await readSize(changed)).toMatchObject({ height: 480, width: 480 });
	});

	it.each([
		["", 400],
		["/images/../../secret.jpg", 400],
		["/images/sort/clip.mov", 400],
		["/images/sort/missing.jpg", 404],
		["/images/sort", 400],
	])("answers for %j with status %i", async (source, status) => {
		const response = await getThumbnail(source);

		expect(response.status).toBe(status);
	});

	it("reports a damaged image and leaves no file behind", async () => {
		writeFileSync(path.join(imageDir, "sort", "broken.jpg"), "not an image");
		const response = await getThumbnail("/images/sort/broken.jpg");

		expect(response.status).toBe(422);
		expect(readdirSync(path.dirname(cacheDir)).length).toBeLessThanOrEqual(1);
	});
});
