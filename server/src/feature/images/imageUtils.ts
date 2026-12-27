import path from "node:path";

import FilePath from "../../lib/filesystem/FilePath.js";

const IMAGE_SRC_ROOT = "/images";

export const normalizeFolder = (folder: string): string =>
	folder.replaceAll("\\", "/").replace(/^\.?\//u, "");

/**
 * Finds the candidate images.json records for a file. The record's stored
 * folder can be out of date (bulk moves used to skip images.json), so when no
 * record has the exact folder, every record with that file name is returned.
 * One candidate is the match; several mean the record is ambiguous and the
 * caller must not guess; none means the file has no record.
 */
export const findImageRecords = <
	T extends { readonly fileName?: unknown; readonly folder?: unknown },
>(
	items: readonly T[],
	fileName: string,
	folder: string,
): readonly T[] => {
	const fileNameLower = fileName.toLowerCase();
	const folderLower = normalizeFolder(folder).toLowerCase();
	const sameName = items.filter(
		(item) =>
			typeof item.fileName === "string" &&
			item.fileName.toLowerCase() === fileNameLower,
	);
	const exactMatch = sameName.find(
		(item) =>
			normalizeFolder(
				typeof item.folder === "string" ? item.folder : "",
			).toLowerCase() === folderLower,
	);

	return exactMatch ? [exactMatch] : sameName;
};

export const TARGET_FOLDER_NOT_FOUND = "Target folder not found";
export const IMAGE_FILE_NOT_FOUND = "Image file not found";

export const toImageSrc = (folder: string, fileName: string): string => {
	const normalizedFolder = normalizeFolder(folder);
	return !normalizedFolder || normalizedFolder === "."
		? `${IMAGE_SRC_ROOT}/${fileName}`
		: `${IMAGE_SRC_ROOT}/${normalizedFolder}/${fileName}`;
};

type ParsedImageSrc = {
	readonly fileName: string;
	readonly folder: string;
	readonly relativePath: string;
};

/**
 * Splits an image src from a request into folder and file name. Returns null
 * for anything that could reach outside the images folder: a ".." segment or
 * a backslash, which Windows treats as a separator.
 */
export const parseImageSrc = (source: string): ParsedImageSrc | null => {
	if (!source.startsWith(`${IMAGE_SRC_ROOT}/`) || source.includes("\\")) {
		return null;
	}

	const segments = source
		.slice(IMAGE_SRC_ROOT.length + 1)
		.split("/")
		.filter((segment) => segment !== "" && segment !== ".");
	const fileName = segments.at(-1);

	if (!fileName || segments.includes("..")) {
		return null;
	}

	return {
		fileName,
		folder: segments.slice(0, -1).join("/"),
		relativePath: segments.join("/"),
	};
};

export const getImageMimeType = (inputPath: string): string => {
	const extension = path.extname(inputPath).toLowerCase();

	switch (extension) {
		case ".avif": {
			return "image/avif";
		}
		case ".gif": {
			return "image/gif";
		}
		case ".jpeg":
		case ".jpg": {
			return "image/jpeg";
		}
		case ".png": {
			return "image/png";
		}
		case ".svg": {
			return "image/svg+xml";
		}
		case ".webp": {
			return "image/webp";
		}
		default: {
			return "application/octet-stream";
		}
	}
};

/**
Whether a browser can show the file as an image; false for .heic and videos.
*/
export const isDisplayableImage = (fileName: string): boolean =>
	getImageMimeType(fileName).startsWith("image/");

export const isSiteFolder = (folder: string): boolean => {
	const normalized = normalizeFolder(folder);
	return normalized === "site" || normalized.startsWith("site/");
};

export const toTitle = (fileName: string): string => {
	const baseName = path.parse(fileName).name;
	return baseName.replaceAll(/[_-]+/gu, " ").trim();
};

export const toCapitalizedFolderName = (folderName: string): string =>
	folderName
		.replaceAll(/[_-]+/gu, " ")
		.split(" ")
		.filter(Boolean)
		.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
		.join(" ");

export const resolveSafeImagePath = (relativePath: string): string | null => {
	const imagesRoot = path.resolve(FilePath.getImageDirAbsolute());
	const resolvedImagePath = path.resolve(imagesRoot, relativePath);
	const relativeToRoot = path.relative(imagesRoot, resolvedImagePath);

	return relativeToRoot.startsWith("..") || path.isAbsolute(relativeToRoot)
		? null
		: resolvedImagePath;
};
