/**
 * Represents a single image item used in image management features.
 * Shared between client and server.
 */
export type ImageItem = {
	readonly currentFolder: string;
	readonly description?: string;
	readonly isMatched: boolean;
	/**
	True when no title is saved and `title` was made from the file name
	*/
	readonly isTitleGenerated?: boolean;
	readonly seq: number;
	readonly src: string;
	readonly title: string;
};
