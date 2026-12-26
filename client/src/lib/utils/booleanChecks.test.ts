import { describe, expect, it } from "vitest";
import { isNonEmptyString } from "./booleanChecks";

describe("booleanChecks", () => {
	describe("isNonEmptyString", () => {
		it("returns true for non-empty strings", () => {
			expect(isNonEmptyString("hello")).toBe(true);
			expect(isNonEmptyString(" ")).toBe(true);
			expect(isNonEmptyString("0")).toBe(true);
		});

		it("returns false for empty strings", () => {
			expect(isNonEmptyString("")).toBe(false);
		});

		it("returns false for null or undefined", () => {
			expect(isNonEmptyString(null)).toBe(false);
			expect(isNonEmptyString(undefined)).toBe(false);
		});
	});
});
