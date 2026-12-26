import type { Pages } from "@site8/shared";

import FilePath from "../../lib/filesystem/FilePath.js";
import { BaseDataService } from "../../services/BaseDataService.js";

export class PagesService extends BaseDataService<Pages> {
	public constructor() {
		super({
			filePath: FilePath.getDataDir("pages.json"),
		});
	}
}
