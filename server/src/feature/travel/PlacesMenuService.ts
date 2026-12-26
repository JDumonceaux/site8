import {
	getPlaceCity,
	type MenuItem,
	type Place,
	slugify,
} from "@site8/shared";
import { Logger } from "../../utils/logger.js";
import type { TravelService } from "./TravelService.js";

/**
 * ID generation constants for hierarchical menu structure
 */
const ID_MULTIPLIER = {
	CITY_TO_PLACE: 1000,
	COUNTRY_TO_CITY: 1000,
} as const;

/**
 * Service for building a recursive menu structure from places data
 * Hierarchy: Country > City > Place Name
 */
export class PlacesMenuService {
	private readonly travelService: TravelService;

	public constructor(travelService: TravelService) {
		this.travelService = travelService;
	}

	/**
	 * Builds a recursive menu structure grouped by Country > City > Name
	 * @returns Array of MenuItem representing countries with nested cities and places
	 */
	public async getPlacesMenu(): Promise<MenuItem[]> {
		Logger.info("PlacesMenuService: getPlacesMenu called");

		const data = await this.travelService.getAllItems();
		return this.buildRecursiveMenu(data.items ?? []);
	}

	/**
	 * Builds city-level menu items for a given country
	 */
	private buildCityMenuItems(
		places: Place[],
		countryId: number,
		countrySlug: string,
	): MenuItem[] {
		// Group places by city
		const citiesMap = Map.groupBy(places, getPlaceCity);

		// Build city-level menu items
		const cityMenuItems: MenuItem[] = [];
		let cityIdOffset = 1;

		const sortedCities = [...citiesMap].toSorted(([a], [b]) =>
			a.localeCompare(b),
		);
		for (const [city, cityPlaces] of sortedCities) {
			const cityId = countryId * ID_MULTIPLIER.COUNTRY_TO_CITY + cityIdOffset;
			const citySlug = slugify(city);
			const cityUrl = `/travel/${countrySlug}/${citySlug}`;

			const cityItem: MenuItem = {
				id: cityId,
				items: this.buildPlaceMenuItems(
					cityPlaces,
					cityId,
					countrySlug,
					citySlug,
				),
				label: city,
				parentItem: { id: countryId, seq: cityIdOffset },
				title: city,
				to: cityUrl,
				type: "menu",
				url: cityUrl,
			};

			cityMenuItems.push(cityItem);
			cityIdOffset++;
		}

		return cityMenuItems;
	}

	/**
	 * Builds place-level menu items (leaf nodes)
	 */
	private buildPlaceMenuItems(
		places: Place[],
		cityId: number,
		countrySlug: string,
		citySlug: string,
	): MenuItem[] {
		return places
			.toSorted((a, b) => (a.name || "").localeCompare(b.name || ""))
			.map((place, index) => {
				const placeId = cityId * ID_MULTIPLIER.CITY_TO_PLACE + index + 1;
				const placeSlug = slugify(place.name);
				const placeUrl = `/travel/${countrySlug}/${citySlug}/${placeSlug}`;

				return {
					id: placeId,
					label: place.name,
					// Store the original place ID for reference
					lineId: place.id,
					parentItem: { id: cityId, seq: index + 1 },
					title: place.name,
					to: placeUrl,
					type: "page",
					url: placeUrl,
				} satisfies MenuItem;
			});
	}

	/**
	 * Builds the recursive menu structure by grouping places by country and city
	 */
	private buildRecursiveMenu(places: readonly Place[]): MenuItem[] {
		// Group places by country
		const countriesMap = new Map<string, Place[]>();

		for (const place of places) {
			if (!place.country) continue;

			const countryPlaces = countriesMap.get(place.country) ?? [];
			countryPlaces.push(place);
			countriesMap.set(place.country, countryPlaces);
		}

		// Build country-level menu items
		const countryMenuItems: MenuItem[] = [];
		let countryId = 1;

		const sortedCountries = [...countriesMap].toSorted(([a], [b]) =>
			a.localeCompare(b),
		);
		for (const [country, countryPlaces] of sortedCountries) {
			const countrySlug = slugify(country);
			const countryUrl = `/travel/${countrySlug}`;
			const countryItem: MenuItem = {
				id: countryId,
				items: this.buildCityMenuItems(countryPlaces, countryId, countrySlug),
				label: country,
				title: country,
				to: countryUrl,
				type: "menu",
				url: countryUrl,
			};

			countryMenuItems.push(countryItem);
			countryId++;
		}

		return countryMenuItems;
	}
}
