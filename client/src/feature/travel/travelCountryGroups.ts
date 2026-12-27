import type { Place, Places } from "@site8/shared";
import { hasValue } from "./travelFilterCore";

export type CountryGroup = {
	readonly countryName: string;
	readonly data: Places;
};

export const groupPlacesByCountry = (
	filteredData: Places | undefined,
	country?: string,
): Map<string, Place[]> | null => {
	return hasValue(country) || filteredData?.items == null
		? null
		: Map.groupBy(filteredData.items, (place) => place.country ?? "Unknown");
};

export const toSortedCountryGroups = (
	groupedByCountry: Map<string, Place[]> | null,
	metadata: Places["metadata"] | undefined,
): CountryGroup[] | null => {
	if (groupedByCountry == null) {
		return null;
	}

	return [...groupedByCountry]
		.toSorted(([a], [b]) => a.localeCompare(b))
		.map(([countryName, places]) => ({
			countryName,
			data: {
				items: places,
				metadata: metadata ?? { title: "" },
			},
		}));
};
