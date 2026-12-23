import type { Place, Places } from "@site8/shared";
import { hasValue } from "./travelFilterCore";

export const groupPlacesByCountry = (
	filteredData: Places | undefined,
	country?: string,
): null | Record<string, Place[]> => {
	return hasValue(country) || filteredData?.items == null
		? null
		: (Object.groupBy(
				filteredData.items,
				(place) => place.country ?? "Unknown",
			) as Record<string, Place[]>);
};

export const toSortedCountryGroups = (
	groupedByCountry: null | Record<string, Place[]>,
	metadata: Places["metadata"] | undefined,
):
	| null
	| {
			countryName: string;
			data: Places;
	  }[] => {
	if (groupedByCountry == null) {
		return null;
	}

	return Object.entries(groupedByCountry)
		.toSorted(([a], [b]) => a.localeCompare(b))
		.map(([countryName, places]) => ({
			countryName,
			data: {
				items: places,
				metadata: metadata ?? { title: "" },
			},
		}));
};
