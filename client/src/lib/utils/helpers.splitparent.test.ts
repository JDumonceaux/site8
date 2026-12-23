import { splitParent } from "./helpers";

describe("splitParent", () => {
	test("should return an array of objects for a valid input string", () => {
		expect.hasAssertions();

		const input = "1,2,3,4,5,6";
		const expected = [
			{ id: 1, seq: 2 },
			{ id: 3, seq: 4 },
			{ id: 5, seq: 6 },
		];

		const result = splitParent(input);

		expect(result).toEqual(expected);
	});

	test.each([
		["an empty input string", ""],
		["an input string with odd number of values", "1,2,3"],
		["an input string with non-numeric values", "1,2,3,4,5,a,6"],
		["undefined input", undefined],
	])("should return undefined for %s", (_case, input) => {
		expect.hasAssertions();

		const result = splitParent(input);

		expect(result).toBeUndefined();
	});
});
