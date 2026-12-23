import { ServiceUrl } from "@lib/utils/constants";
import type { Place } from "@site8/shared";
import { describe, expect, it } from "vitest";
import { getPlaceSaveRequest, toPlaceRequestBody } from "./travelRequests";

describe("toPlaceRequestBody", () => {
	it("sends null for fields the place does not have, so the server can clear them", () => {
		const place: Place = { id: 4, name: "Paris" };

		expect(toPlaceRequestBody(place)).toEqual({
			address: null,
			city: null,
			country: null,
			description: null,
			lat: null,
			lon: null,
			name: "Paris",
			region: null,
			state: null,
			tags: null,
			type: null,
			visited: null,
		});
	});

	it("sends edited values, including zero and negative coordinates", () => {
		const place: Place = {
			city: "Quito",
			id: 7,
			lat: -0.18,
			lon: 0,
			name: "Quito",
			tags: ["City"],
			visited: true,
		};

		expect(toPlaceRequestBody(place)).toMatchObject({
			city: "Quito",
			lat: -0.18,
			lon: 0,
			tags: ["City"],
			visited: true,
		});
	});

	it("never sends images or urls, which the server keeps as stored", () => {
		const place: Place = {
			id: 2,
			images: [{ id: 5, role: "primary" }],
			name: "Bouillon Julien",
			urls: [{ url: "https://example.com" }],
		};

		const body = toPlaceRequestBody(place);

		expect(body).not.toHaveProperty("images");
		expect(body).not.toHaveProperty("urls");
		expect(body).not.toHaveProperty("id");
	});
});

describe("getPlaceSaveRequest", () => {
	it("creates a new place with POST", () => {
		expect(getPlaceSaveRequest({ id: 0, name: "New" })).toEqual({
			method: "post",
			url: ServiceUrl.ENDPOINT_TRAVEL,
		});
	});

	it("updates an existing place with PUT to its id", () => {
		expect(getPlaceSaveRequest({ id: 12, name: "Old" })).toEqual({
			method: "put",
			url: `${ServiceUrl.ENDPOINT_TRAVEL}/12`,
		});
	});
});
