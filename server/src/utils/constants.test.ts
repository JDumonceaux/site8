import { afterEach, describe, expect, it, vi } from "vitest";

import { getCurrentYear } from "./constants.js";

describe("getCurrentYear", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("moves to the new year without a restart", () => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-12-31T23:59:00"));

		expect(getCurrentYear()).toBe(2026);

		vi.setSystemTime(new Date("2027-01-01T00:01:00"));

		expect(getCurrentYear()).toBe(2027);
	});
});
