import type { Image } from "@site8/shared";

/**
 * File system representation of an image
 */
export type ImageFileLocation = {
	readonly fileName: string;
	readonly folder: string;
};

/**
 * Image file with edit tracking
 */
export type ImageFileEdit = ImageFileLocation & {
	readonly originalFolder?: string;
};

/**
 * One entry in images.json. Entries can be partial and can carry extra fields.
 */
export type ImagesIndexItem = Partial<Image> & Record<string, unknown>;

/**
 * The images.json data file.
 */
export type ImagesIndexFile = {
	readonly items?: readonly ImagesIndexItem[];
	readonly metadata?: Record<string, unknown>;
};
