/**
 * The filters in a travel URL, /travel/:country/:city/:item, as slugs
 */
export type TravelRouteParams = {
	city?: string;
	country?: string;
	item?: string;
};
