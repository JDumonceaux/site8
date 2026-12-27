import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

import { doesPathExist } from "../../lib/filesystem/doesPathExist.js";
import FilePath from "../../lib/filesystem/FilePath.js";

// Covers a card on the images page, which is at most about 460px wide.
const MIN_HEIGHT = 360;
const MIN_WIDTH = 480;
const QUALITY = 80;

/**
 * Makes small WebP versions of images and keeps them on disk. The folder can
 * be deleted at any time; the files are made again when needed.
 */
export class ThumbnailService {
	private readonly pending = new Map<string, Promise<void>>();

	/**
	 * Returns the name of the thumbnail file in the thumbnail folder, making it
	 * first if needed. The name changes when the image does, so it also works as
	 * a version.
	 */
	public async getThumbnailFile(imagePath: string): Promise<string> {
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Caller resolves the path inside the images folder
		const { mtimeMs, size } = await stat(imagePath);
		const version = [imagePath, mtimeMs, size, MIN_WIDTH, MIN_HEIGHT, QUALITY];
		const hash = createHash("sha256").update(version.join("|")).digest("hex");
		const fileName = `${hash}.webp`;
		const target = path.join(FilePath.getThumbnailDirAbsolute(), fileName);

		if (!(await doesPathExist(target))) {
			const creation =
				this.pending.get(target) ?? this.createThumbnail(imagePath, target);
			this.pending.set(target, creation);
			try {
				await creation;
			} finally {
				this.pending.delete(target);
			}
		}
		return fileName;
	}

	private async createThumbnail(
		imagePath: string,
		target: string,
	): Promise<void> {
		// Read first: given a path, sharp can keep the file open, and Windows
		// then refuses to move or delete it.
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- See getThumbnailFile
		const original = await readFile(imagePath);
		const thumbnail = await sharp(original)
			.autoOrient()
			.resize({
				fit: "outside",
				height: MIN_HEIGHT,
				width: MIN_WIDTH,
				withoutEnlargement: true,
			})
			.webp({ quality: QUALITY })
			.toBuffer();

		// Renamed into place, so a request never reads half a file.
		const temporary = `${target}.${randomUUID()}.tmp`;
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Fixed folder
		await mkdir(path.dirname(target), { recursive: true });
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Fixed folder, hashed name
		await writeFile(temporary, thumbnail);
		// eslint-disable-next-line security/detect-non-literal-fs-filename -- Fixed folder, hashed name
		await rename(temporary, target);
	}
}
