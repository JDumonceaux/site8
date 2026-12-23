import { ServiceUrl } from "@lib/utils/constants";
import type { Place, PlaceInput } from "@site8/shared";

type PlaceSaveRequest = {
	readonly method: "post" | "put";
	readonly url: string;
};

/**
 * Builds the body for saving a place. Fields the place lacks are sent as
 * null so the server can clear them; JSON would drop an undefined value.
 * Images and urls are left out because the list shows only some of them.
 */
export const toPlaceRequestBody = (place: Place): PlaceInput => {
	return {
		address: place.address ?? null,
		city: place.city ?? null,
		country: place.country ?? null,
		description: place.description ?? null,
		lat: place.lat ?? null,
		lon: place.lon ?? null,
		name: place.name,
		region: place.region ?? null,
		state: place.state ?? null,
		tags: place.tags ?? null,
		type: place.type ?? null,
		// The checkbox cannot tell "not visited" from "never set"; null keeps
		// places that never had the field unchanged.
		visited: place.visited === true ? true : null,
	};
};

/**
A place with id 0 is new and is created; any other id is updated.
*/
export const getPlaceSaveRequest = (place: Place): PlaceSaveRequest => {
	return place.id === 0
		? { method: "post", url: ServiceUrl.ENDPOINT_TRAVEL }
		: { method: "put", url: `${ServiceUrl.ENDPOINT_TRAVEL}/${place.id}` };
};

export const getPlaceUrl = (placeId: number): string =>
	`${ServiceUrl.ENDPOINT_TRAVEL}/${placeId}`;
