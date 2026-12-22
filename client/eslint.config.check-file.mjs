// eslint.config.check-file.mjs

import {
	commonFileNameConventions,
	commonFileNameOptions,
} from "@site8/shared/eslint-config/check-file";
import pluginCheckFile from "eslint-plugin-check-file";

// check-file's own CAMEL_CASE, PASCAL_CASE and KEBAB_CASE globs. Every matching
// pattern must pass, so source and test files use non-overlapping patterns.
const camelCase = "+([a-z])*([a-z0-9])*([A-Z]*([a-z0-9]))";
const pascalCase = "*([A-Z]*([a-z0-9]))";
const kebabCase = "+([a-z])*([a-z0-9])*(-+([a-z0-9]))";

const config = {
	name: "Site8-check-file",
	plugins: {
		"check-file": pluginCheckFile,
	},
	rules: {
		// Filename conventions by extension
		"check-file/filename-naming-convention": [
			"error",
			{
				...commonFileNameConventions,
				"**/!(*.test).{js,mjs,ts}": "CAMEL_CASE",
				// Site8's entry point is src/main.tsx (lowercase, Vite's default name).
				"**/!(*.test|main).{jsx,tsx}": "PASCAL_CASE",
				"**/*.html": "FLAT_CASE",
				// Tests also allow kebab-case (unused-source-templates.test.tsx).
				"**/*.test.{js,mjs,ts}": `@(${camelCase}|${kebabCase})`,
				"**/*.test.{jsx,tsx}": `@(${pascalCase}|${camelCase}|${kebabCase})`,
			},
			commonFileNameOptions,
		],
		"check-file/folder-naming-convention": [
			"error",
			{
				// Using 'KEBAB_CASE' for folder naming to match project convention; update if other casing is used elsewhere
				"**/*": "KEBAB_CASE",
			},
		],
	},
};

export default config;
