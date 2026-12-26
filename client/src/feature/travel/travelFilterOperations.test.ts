import type { Places } from "@site8/shared";
import { describe, expect, it } from "vitest";
import { filterPlaces, getTravelPageTitle } from "./travelFilterOperations";

const places: Places = {
	items: [
		{ city: "Paris", country: "France", id: 1, name: "Louvre Museum" },
		{ country: "France", id: 2, name: "Road trip" },
		{ city: "  ", country: "France", id: 3, name: "Blank city" },
	],
	metadata: { title: "Travel" },
};

describe("filterPlaces", () => {
	it("finds the places of a city", () => {
		const result = filterPlaces(places, { city: "paris", country: "france" });

		expect(result?.items?.map((place) => place.id)).toEqual([1]);
	});

	// The travel menu links these places to /travel/france/unknown.
	it("finds places without a city under unknown", () => {
		const result = filterPlaces(places, { city: "unknown", country: "france" });

		expect(result?.items?.map((place) => place.id)).toEqual([2, 3]);
	});
});

describe("getTravelPageTitle", () => {
	it("names the unknown city in the title", () => {
		const params = { city: "unknown", country: "france" };

		expect(getTravelPageTitle(filterPlaces(places, params), params)).toBe(
			"Unknown, France",
		);
	});
});
