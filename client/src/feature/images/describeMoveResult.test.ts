import { describe, expect, it } from "vitest";
import { describeMoveResult } from "./describeMoveResult";

describe("describeMoveResult", () => {
	it("reports the moved count", () => {
		expect(describeMoveResult(1, 0)).toBe("Moved 1 image");
		expect(describeMoveResult(3, 0)).toBe("Moved 3 images");
	});

	it("says which images were not moved and why", () => {
		expect(describeMoveResult(2, 1)).toBe(
			"Moved 2 images. 1 image was not moved because the file is missing or that folder already has a file with the same name.",
		);
		expect(describeMoveResult(0, 2)).toBe(
			"Moved 0 images. 2 images were not moved because the file is missing or that folder already has a file with the same name.",
		);
	});
});
