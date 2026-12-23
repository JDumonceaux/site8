import type { TestCode } from "@site8/shared";
import { describe, expect, it } from "vitest";
import { getCodeToSave } from "./utils";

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

	it("returns undefined when there is no code", () => {
		expect(getCodeToSave(undefined, [], upperCase)).toBeUndefined();
		expect(
			getCodeToSave([{ content: "x", id: 1, type: "a" }], [], upperCase),
		).toBeUndefined();
	});
});
