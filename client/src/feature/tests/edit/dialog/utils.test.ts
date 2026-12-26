import type { TestCode } from "@site8/shared";
import { describe, expect, it } from "vitest";
import { getCodeToSave, withCodeIds } from "./utils";

const upperCase = (type: string): string => type.toUpperCase();

describe("getCodeToSave", () => {
	it("keeps the stored code exactly when the user did not change it", () => {
		const stored: TestCode[] = [{ content: "x", id: 1, type: "prompt" }];

		expect(getCodeToSave(stored, [...stored], upperCase)).toBe(stored);
	});

	it("normalizes the types once the user changed the code", () => {
		const stored: TestCode[] = [{ content: "x", id: 1, type: "prompt" }];
		const edited: TestCode[] = [{ content: "y", id: 1, type: "prompt" }];

		expect(getCodeToSave(stored, edited, upperCase)).toEqual([
			{ content: "y", id: 1, type: "PROMPT" },
		]);
	});

	it("keeps stored code without ids when only the dialog added them", () => {
		const stored = [{ content: "x", type: "prompt" }] as TestCode[];

		expect(getCodeToSave(stored, withCodeIds(stored), upperCase)).toBe(stored);
	});

	it("returns undefined when there is no code", () => {
		expect(getCodeToSave(undefined, [], upperCase)).toBeUndefined();
		expect(
			getCodeToSave([{ content: "x", id: 1, type: "a" }], [], upperCase),
		).toBeUndefined();
	});
});
