import { getPlaceCity, type Place, slugify } from "@site8/shared";

export const hasValue = (value?: string): value is string => {
	return value != null && value !== "";
};

export const byCountry =
	(country?: string) =>
	(place: Place): boolean => {
		return !hasValue(country) || slugify(place.country ?? "") === country;
	};

export const byCity =
	(city?: string) =>
	(place: Place): boolean => {
		return !hasValue(city) || slugify(getPlaceCity(place)) === city;
	};

export const byItem =
	(item?: string) =>
	(place: Place): boolean => {
		return !hasValue(item) || slugify(place.name) === item;
	};
