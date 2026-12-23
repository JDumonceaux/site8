import { IMAGE_BASE } from "./constants";
import { getSRC } from "./helpers";

describe("getSRC", () => {
	test("should return the source URL for an image in a folder", () => {
		expect.hasAssertions();

		const result = getSRC("2025", "image.jpg");

		expect(result).toBe(`${IMAGE_BASE}/2025/image.jpg`);
	});

	test.each([
		["folder is undefined", undefined],
		["folder is empty", ""],
		["folder is whitespace", " ".repeat(3)],
	])("should leave out the folder if %s", (_case, folder) => {
		expect.hasAssertions();

		const result = getSRC(folder, "image.jpg");

		expect(result).toBe(`${IMAGE_BASE}/image.jpg`);
	});

	test("should trim the folder and fileName", () => {
		expect.hasAssertions();

		const result = getSRC(" 2025 ", " image.jpg ");

		expect(result).toBe(`${IMAGE_BASE}/2025/image.jpg`);
	});

	test.each([
		["fileName is undefined", "images", undefined],
		["fileName is empty", "images", ""],
		["fileName is whitespace", "images", " ".repeat(3)],
		["both folder and fileName are empty", "", ""],
	])("should return undefined if %s", (_case, folder, fileName) => {
		expect.hasAssertions();

		const result = getSRC(folder, fileName);

		expect(result).toBeUndefined();
	});
});
