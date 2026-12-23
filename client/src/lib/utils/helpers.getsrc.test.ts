import { getSRC } from "./helpers";

describe("getSRC", () => {
	test("should return the source URL for an image file", () => {
		expect.hasAssertions();

		const folder = "images";
		const fileName = "image.jpg";

		const result = getSRC(folder, fileName);

		expect(result).toBe("https://example.com/images/image.jpg");
	});

	test.each([
		["fileName is empty", "images", ""],
		["fileName is whitespace", "images", " ".repeat(3)],
		["folder is empty", "", "image.jpg"],
		["folder is whitespace", " ".repeat(3), "image.jpg"],
		["both folder and fileName are empty", "", ""],
	])("should return undefined if %s", (_case, folder, fileName) => {
		expect.hasAssertions();

		const result = getSRC(folder, fileName);

		expect(result).toBeUndefined();
	});
});
