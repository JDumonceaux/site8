import { isValidArray } from "./helpers";

describe("isValidArray", () => {
	test("should return true for a valid non-empty array", () => {
		expect.hasAssertions();

		const array = [1, 2, 3];

		const isResult = isValidArray(array);

		expect(isResult).toBe(true);
	});

	test("should return false for an empty array", () => {
		expect.hasAssertions();

		const array: unknown[] = [];

		const isResult = isValidArray(array);

		expect(isResult).toBe(false);
	});

	test("should return false for undefined", () => {
		expect.hasAssertions();

		const array = undefined;

		const isResult = isValidArray(array);

		expect(isResult).toBe(false);
	});

	test("should return false for null", () => {
		expect.hasAssertions();

		const array = null;

		const isResult = isValidArray(array);

		expect(isResult).toBe(false);
	});
});
