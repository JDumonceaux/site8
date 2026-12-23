import * as v from "valibot";
import type { Collection } from "./Collection.js";

const tagsSchema = v.array(v.string());

export const PlaceUrlSchema = v.object({
	name: v.optional(v.string()),
	// What the link is for, such as "Official Website" or "menu".
	role: v.optional(v.string()),
	type: v.optional(v.string()),
	url: v.string(),
});

export const PlaceImageSchema = v.object({
	// alt, src and title are filled in from images.json by GET /api/travel.
	alt: v.optional(v.string()),
	description: v.optional(v.string()),
	fileName: v.optional(v.string()),
	folder: v.optional(v.string()),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	name: v.optional(v.string()),
	role: v.optional(v.string()),
	src: v.optional(v.string()),
	title: v.optional(v.string()),
});

export const PlaceSchema = v.object({
	address: v.optional(v.string()),
	city: v.optional(v.string()),
	country: v.optional(v.string()),
	description: v.optional(v.string()),
	id: v.pipe(v.number(), v.integer(), v.minValue(1)),
	images: v.optional(v.array(PlaceImageSchema)),
	lat: v.optional(v.number()),
	lon: v.optional(v.number()),
	name: v.pipe(v.string(), v.minLength(1)),
	region: v.optional(v.string()),
	state: v.optional(v.string()),
	tags: v.optional(tagsSchema),
	type: v.optional(v.string()),
	urls: v.optional(v.array(PlaceUrlSchema)),
	visited: v.optional(v.boolean()),
});

const optionalText = v.nullish(v.string());
const LATITUDE_MESSAGE = "Latitude must be between -90 and 90.";
const LONGITUDE_MESSAGE = "Longitude must be between -180 and 180.";

/**
 * A latitude in degrees. The edit dialog checks the same range.
 */
export const latitudeSchema = v.pipe(
	v.number(LATITUDE_MESSAGE),
	v.minValue(-90, LATITUDE_MESSAGE),
	v.maxValue(90, LATITUDE_MESSAGE),
);
/**
 * A longitude in degrees. The edit dialog checks the same range.
 */
export const longitudeSchema = v.pipe(
	v.number(LONGITUDE_MESSAGE),
	v.minValue(-180, LONGITUDE_MESSAGE),
	v.maxValue(180, LONGITUDE_MESSAGE),
);
const placeNameSchema = v.pipe(
	v.string("Name is required."),
	v.minLength(1, "Name is required."),
);

/**
 * Body of POST /api/travel and PUT /api/travel/:id: the fields the edit
 * dialog can change. A missing key leaves the stored value alone; `null`
 * clears it. Images and urls are not editable here and are always kept.
 */
export const PlaceInputSchema = v.object({
	address: optionalText,
	city: optionalText,
	country: optionalText,
	description: optionalText,
	lat: v.nullish(latitudeSchema),
	lon: v.nullish(longitudeSchema),
	name: v.optional(placeNameSchema),
	region: optionalText,
	state: optionalText,
	tags: v.nullish(tagsSchema),
	type: optionalText,
	visited: v.nullish(v.boolean()),
});

export type PlaceInput = v.InferOutput<typeof PlaceInputSchema>;
export type Place = v.InferOutput<typeof PlaceSchema>;

/**
 * Places collection type
 * Wraps Place items in a Collection structure
 */
export type Places = Collection<Place>;
