import type { Images } from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";
import { getImagesFileService } from "../../utils/ServiceFactory.js";
import { findImageRecords } from "./imageUtils.js";

export class ImagesService extends BaseDataService<Images> {
	public constructor() {
		super({
			filePath: FilePath.getDataDir("images.json"),
		});
	}

	public override async getItems(): Promise<Images> {
		const data = await this.readFile();

		// Read folder and src from the files on disk, because the values stored
		// in images.json can be out of date.
		const filesByName = Map.groupBy(
			getImagesFileService().getItemsFromBaseDirectory() ?? [],
			(file) => file.fileName.toLowerCase(),
		);

		return {
			...data,
			items: (data.items ?? []).map((item) => {
				// A name can be in several folders; then only the stored folder says
				// which file this record is for.
				const files = findImageRecords(
					filesByName.get(item.fileName.toLowerCase()) ?? [],
					item.fileName,
					item.folder,
				);
				const file = files.length === 1 ? files[0] : undefined;
				const folder = file?.folder ?? "";
				return {
					...item,
					folder,
					src: this.toSrc(folder, file?.fileName ?? item.fileName),
				};
			}),
		};
	}

	private toSrc(folder: string, fileName: string): string {
		return folder ? `/images/${folder}/${fileName}` : `/images/${fileName}`;
	}
}
