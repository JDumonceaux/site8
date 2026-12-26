/**
 * The city a place is listed under. Places without one share an "Unknown" city,
 * which the travel menu links to and the travel page filters by.
 */
export const getPlaceCity = (place: { readonly city?: string }): string => {
	const city = place.city?.trim() ?? "";
	return city === "" ? "Unknown" : city;
};
