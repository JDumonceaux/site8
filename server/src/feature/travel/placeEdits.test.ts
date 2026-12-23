import { type Place, PlaceInputSchema } from "@site8/shared";
import * as v from "valibot";
import { describe, expect, it } from "vitest";

import {
	describePlaceIssues,
	getNextPlaceId,
	locatePlace,
	parsePlaceId,
} from "./placeEdits.js";

const places: Place[] = [
	{ id: 1, name: "One" },
	{ id: 5, name: "Five" },
	{ id: 3, name: "Three" },
];

describe("locatePlace", () => {
	it("finds the only place with the id", () => {
		expect(locatePlace(places, 5)).toStrictEqual({ index: 1 });
	});

	it("reports a missing id", () => {
		expect(locatePlace(places, 9)).toStrictEqual({
			index: -1,
			problem: "not-found",
		});
	});

	it("reports an id two places share, so an edit cannot hit the wrong one", () => {
		const withDuplicate = [...places, { id: 5, name: "Other five" }];

		expect(locatePlace(withDuplicate, 5)).toStrictEqual({
			index: -1,
			problem: "duplicate-id",
		});
	});
});

describe("getNextPlaceId", () => {
	it("returns one more than the highest id, never reusing a deleted one", () => {
		expect(getNextPlaceId(places)).toBe(6);
	});

	it("starts at 1 for an empty list", () => {
		expect(getNextPlaceId([])).toBe(1);
	});
});

describe("parsePlaceId", () => {
	it("accepts a positive integer", () => {
		expect(parsePlaceId("12")).toBe(12);
	});

	it.each(["0", "-1", "1.5", "abc", "", undefined])("rejects %s", (value) => {
		expect(parsePlaceId(value)).toBeUndefined();
	});
});

describe("describePlaceIssues", () => {
	it.each([
		[{ lat: 123 }, "Latitude must be between -90 and 90."],
		[{ lon: -181 }, "Longitude must be between -180 and 180."],
		[{ name: "" }, "Name is required."],
		[
			{ lat: 91, lon: 200 },
			"Latitude must be between -90 and 90. Longitude must be between -180 and 180.",
		],
	])("turns %o into a readable message", (body, expected) => {
		const result = v.safeParse(PlaceInputSchema, body);

		expect(result.success).toBe(false);
		expect(describePlaceIssues(result.issues ?? [])).toBe(expected);
	});
});
