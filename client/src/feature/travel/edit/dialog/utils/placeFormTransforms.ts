import type { Place } from "@site8/shared";

export type PlaceFormValues = {
	address: string;
	city: string;
	country: string;
	description: string;
	lat: string;
	lon: string;
	name: string;
	region: string;
	state: string;
	tags: string;
	type: string;
	visited: boolean;
};

const formatTags = (tags: string[] | undefined): string => {
	return !tags || tags.length === 0 ? "" : tags.join(", ");
};

export const parseTags = (tagsString: string): string[] | undefined => {
	const trimmed = tagsString.trim();
	return trimmed
		? trimmed
				.split(",")
				.map((tag) => tag.trim())
				.filter((tag) => tag.length > 0)
		: undefined;
};

const toOptionalNumber = (value: string): number | undefined => {
	return value.trim() ? Number(value) : undefined;
};

const toOptionalString = (value: string): string | undefined => {
	return value.trim() || undefined;
};

export const normalizeValues = (values: PlaceFormValues) => {
	return {
		address: toOptionalString(values.address),
		city: toOptionalString(values.city),
		country: toOptionalString(values.country),
		description: toOptionalString(values.description),
		lat: toOptionalNumber(values.lat),
		lon: toOptionalNumber(values.lon),
		name: values.name,
		region: toOptionalString(values.region),
		state: toOptionalString(values.state),
		tags: parseTags(values.tags),
		type: toOptionalString(values.type),
		visited: values.visited,
	};
};

const EMPTY_PLACE_FORM_VALUES: Readonly<PlaceFormValues> = {
	address: "",
	city: "",
	country: "",
	description: "",
	lat: "",
	lon: "",
	name: "",
	region: "",
	state: "",
	tags: "",
	type: "",
	visited: false,
};

const toText = (value: number | string | undefined): string => {
	return value?.toString() ?? "";
};

export const createPlaceFormValues = (item: null | Place): PlaceFormValues => {
	if (!item) {
		return { ...EMPTY_PLACE_FORM_VALUES };
	}

	return {
		address: toText(item.address),
		city: toText(item.city),
		country: toText(item.country),
		description: toText(item.description),
		lat: toText(item.lat),
		lon: toText(item.lon),
		name: item.name,
		region: toText(item.region),
		state: toText(item.state),
		tags: formatTags(item.tags),
		type: toText(item.type),
		visited: item.visited ?? false,
	};
};

export const toPlaceFormData = (values: PlaceFormValues) => {
	return {
		...normalizeValues(values),
		name: values.name,
		tags: values.tags.trim(),
	};
};
