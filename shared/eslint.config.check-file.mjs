import pluginCheckFile from "eslint-plugin-check-file";
import {
	commonFileNameConventions,
	commonFileNameOptions,
} from "./eslint.config.check-file.common.mjs";

const config = {
	name: "Site8-check-file",
	plugins: {
		"check-file": pluginCheckFile,
	},
	rules: {
		"check-file/filename-naming-convention": [
			"error",
			{
				...commonFileNameConventions,
				"*.mjs": "CAMEL_CASE",
				// Types are PascalCase; utils and the barrel index files are camelCase.
				"src/*.ts": "CAMEL_CASE",
				"src/types/**/!(index).ts": "PASCAL_CASE",
				"src/utils/**/*.ts": "CAMEL_CASE",
			},
			commonFileNameOptions,
		],
		"check-file/folder-naming-convention": [
			"error",
			{
				"**/*": "KEBAB_CASE",
			},
		],
	},
};

export default config;
