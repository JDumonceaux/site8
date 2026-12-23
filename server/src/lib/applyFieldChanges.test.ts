import { describe, expect, it } from "vitest";

import { applyFieldChanges } from "./applyFieldChanges.js";

describe("applyFieldChanges", () => {
	const stored = { city: "Rome", id: 1, name: "Colosseum", tags: ["ruin"] };

	it("keeps fields the changes leave out or set to undefined", () => {
		expect(applyFieldChanges(stored, { city: undefined })).toStrictEqual(
			stored,
		);
	});

	it("sets changed fields", () => {
		expect(applyFieldChanges(stored, { city: "Roma" }).city).toBe("Roma");
	});

	it("removes a field set to null", () => {
		expect(applyFieldChanges(stored, { city: null })).not.toHaveProperty(
			"city",
		);
	});

	it("keeps an empty stored value when it is cleared, so an unchanged save changes nothing", () => {
		const withEmpty = { ...stored, region: "", tags: [] };

		expect(
			applyFieldChanges(withEmpty, { region: null, tags: null }),
		).toStrictEqual(withEmpty);
	});

	it("keeps the stored value when only key order differs", () => {
		const nested = { id: 1, location: { lat: 1, lon: 2 } };
		// Built from entries so the keys stay in the opposite order.
		const reordered = Object.fromEntries([
			["lon", 2],
			["lat", 1],
		]);
		const result = applyFieldChanges(nested, { location: reordered });

		expect(Object.keys(result.location)).toStrictEqual(["lat", "lon"]);
	});

	it("does not change the stored object", () => {
		applyFieldChanges(stored, { city: "Roma", name: null });

		expect(stored).toStrictEqual({
			city: "Rome",
			id: 1,
			name: "Colosseum",
			tags: ["ruin"],
		});
	});
});
