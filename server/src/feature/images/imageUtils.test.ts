import { describe, expect, it } from "vitest";

import { normalizeFolder, parseImageSrc, toImageSrc } from "./imageUtils.js";

describe("parseImageSrc", () => {
	it("splits a src into folder and file name", () => {
		expect(parseImageSrc("/images/2024/art/aaa.jpg")).toStrictEqual({
			fileName: "aaa.jpg",
			folder: "2024/art",
			relativePath: "2024/art/aaa.jpg",
		});
	});

	it("drops harmless . segments", () => {
		expect(parseImageSrc("/images/./2024/aaa.jpg")?.relativePath).toBe(
			"2024/aaa.jpg",
		);
	});

	it.each([
		["a .. segment", "/images/../../../server/data/places.json"],
		["a .. segment after a folder", "/images/2024/../../server/data/x.json"],
		["backslashes", String.raw`/images/..\..\server\data\places.json`],
		["a different root", "/imagesX/2024/aaa.jpg"],
		["no file name", "/images/"],
	])("rejects %s, so a path cannot leave the images folder", (_label, src) => {
		expect(parseImageSrc(src)).toBeNull();
	});
});

describe("toImageSrc", () => {
	it("builds a src with forward slashes from a stored folder", () => {
		expect(toImageSrc(String.raw`2025\travel`, "royal_mile.jpg")).toBe(
			"/images/2025/travel/royal_mile.jpg",
		);
	});

	it("leaves the folder out for the images root", () => {
		expect(toImageSrc("", "aaa.jpg")).toBe("/images/aaa.jpg");
	});

	it("builds a src that parseImageSrc accepts", () => {
		const src = toImageSrc(String.raw`art\sculpture`, "image0.jpeg");

		expect(parseImageSrc(src)?.folder).toBe(normalizeFolder("art/sculpture"));
	});
});
