import { combineParent } from "./helpers";

describe("combineParent", () => {
	test('should return "0,0" for an empty input array', () => {
		expect.hasAssertions();

		const input: { id?: number; seq?: number }[] = [];
		const expected = "0,0";

		const result = combineParent(input);

		expect(result).toEqual(expected);
	});

	test('should return "1,2,3,4,5,6" for a valid input array', () => {
		expect.hasAssertions();

		const input = [
			{ id: 1, seq: 2 },
			{ id: 3, seq: 4 },
			{ id: 5, seq: 6 },
		];
		const expected = "1,2,3,4,5,6";

		const result = combineParent(input);

		expect(result).toEqual(expected);
	});

	test("should skip items that are missing an id or seq", () => {
		expect.hasAssertions();

		const input = [
			{ id: 1, seq: 2 },
			{ id: undefined, seq: 4 },
			{ id: 3, seq: undefined },
			{ id: undefined, seq: undefined },
			{ id: 5, seq: 6 },
		];
		const expected = "1,2,5,6";

		const result = combineParent(input);

		expect(result).toEqual(expected);
	});

	test("should return an empty string for an undefined input", () => {
		expect.hasAssertions();

		const input = undefined;
		const expected = "";

		const result = combineParent(input);

		expect(result).toEqual(expected);
	});
});
