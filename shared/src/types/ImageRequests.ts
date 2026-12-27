import * as v from "valibot";

/**
 * Which images GET /api/images returns: all of them, or only those with or
 * without a record in images.json.
 */
export const MATCHED_FILTERS = ["all", "matchedOnly", "unmatchedOnly"] as const;
export type MatchedFilter = (typeof MATCHED_FILTERS)[number];

const optionalText = v.optional(v.string());
const IMAGE_SRC_MESSAGE = "src is required and must start with /images/";
const imageSrcSchema = v.pipe(
	v.string(IMAGE_SRC_MESSAGE),
	v.trim(),
	v.startsWith("/images/", IMAGE_SRC_MESSAGE),
);
const FILE_NAME_MESSAGE = "targetFileName is required";
const targetFileNameSchema = v.pipe(
	v.string(FILE_NAME_MESSAGE),
	v.trim(),
	v.minLength(1, FILE_NAME_MESSAGE),
);
const targetFolderSchema = v.pipe(
	v.string("targetFolder must be a string"),
	v.trim(),
);

/**
 * Body of PUT /api/image/update. A missing title or description leaves the
 * stored value alone; an empty one clears it. A missing folder keeps the image
 * where it is.
 */
export const ImageUpdateInputSchema = v.strictObject({
	description: v.optional(v.string("description must be a string")),
	src: imageSrcSchema,
	targetFileName: targetFileNameSchema,
	targetFolder: v.optional(targetFolderSchema),
	title: v.optional(v.string("title must be a string")),
});

export type ImageUpdateInput = v.InferOutput<typeof ImageUpdateInputSchema>;

const ENTRY_FILE_NAME_MESSAGE = "entry.fileName is required";
const ENTRY_FOLDER_MESSAGE = "entry.folder is required";
const imageEntrySchema = v.strictObject({
	alt: optionalText,
	description: optionalText,
	fileName: v.pipe(
		v.string(ENTRY_FILE_NAME_MESSAGE),
		v.minLength(1, ENTRY_FILE_NAME_MESSAGE),
	),
	folder: v.pipe(
		v.string(ENTRY_FOLDER_MESSAGE),
		v.minLength(1, ENTRY_FOLDER_MESSAGE),
	),
	title: optionalText,
});

/**
 * Body of POST /api/image/add-item.
 */
export const ImageAddInputSchema = v.strictObject({ entry: imageEntrySchema });

export type ImageAddInput = v.InferOutput<typeof ImageAddInputSchema>;

export type ImageUpdateResponse = {
	readonly id: number;
	readonly ok: boolean;
	readonly src: string;
};

export type ImageDeleteResponse = {
	readonly deletedFile: boolean;
	readonly ok: boolean;
	readonly removedEntries: number;
};

const IDENTIFY_SRC_MESSAGE = "src is required";

/**
 * Body of POST /api/image/identify.
 */
export const ImageIdentifyInputSchema = v.object(
	{
		src: v.pipe(
			v.string(IDENTIFY_SRC_MESSAGE),
			v.trim(),
			v.minLength(1, IDENTIFY_SRC_MESSAGE),
		),
	},
	IDENTIFY_SRC_MESSAGE,
);

export type ImageIdentifyInput = v.InferOutput<typeof ImageIdentifyInputSchema>;

export type ImageIdentifyResponse = {
	readonly description?: string;
	readonly ok: boolean;
	readonly result: string;
	readonly status: "returned";
	readonly title?: string;
};

const IMAGE_SRCS_MESSAGE = "imageSrcs is required";
const MOVE_FOLDER_MESSAGE = "targetFolder is required";
const imageSrcListSchema = v.array(
	v.string("imageSrcs must be a list of strings"),
	IMAGE_SRCS_MESSAGE,
);

/**
 * Body of POST /api/images/move.
 */
export const ImageMoveInputSchema = v.object(
	{
		imageSrcs: v.pipe(imageSrcListSchema, v.minLength(1, IMAGE_SRCS_MESSAGE)),
		targetFolder: v.pipe(
			v.string(MOVE_FOLDER_MESSAGE),
			v.trim(),
			v.minLength(1, MOVE_FOLDER_MESSAGE),
		),
	},
	"imageSrcs and targetFolder are required",
);

export type ImageMoveInput = v.InferOutput<typeof ImageMoveInputSchema>;

export type ImageMoveResponse = {
	readonly movedCount: number;
	readonly ok: boolean;
	/**
	Sources not moved: invalid, not an image file on disk, or a file with that name is already in the target folder
	*/
	readonly skippedSrcs: readonly string[];
};
