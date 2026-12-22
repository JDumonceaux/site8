// eslint.config.check-file.mjs
import { commonFileNameOptions } from "@site8/shared/eslint-config/check-file";
import pluginCheckFile from "eslint-plugin-check-file";

// check-file's own CAMEL_CASE, PASCAL_CASE and KEBAB_CASE globs. Every matching
// pattern must pass, so source and test files use non-overlapping patterns.
const camelCase = "+([a-z])*([a-z0-9])*([A-Z]*([a-z0-9]))";
const pascalCase = "*([A-Z]*([a-z0-9]))";
const kebabCase = "+([a-z])*([a-z0-9])*(-+([a-z0-9]))";

const config = {
	files: ["src/**/*.ts"],
	name: "Site8-check-file",
	plugins: {
		"check-file": pluginCheckFile,
	},
	rules: {
		"check-file/filename-naming-convention": [
			"warn",
			{
				// Classes are PascalCase (FamilyService.ts); functions are camelCase.
				"src/**/!(*.test|*.fixture).ts": `@(${camelCase}|${pascalCase})`,
				// Tests and their shared fixtures also allow kebab-case (clean-citations.test.ts).
				"src/**/*.@(test|fixture).ts": `@(${camelCase}|${pascalCase}|${kebabCase})`,
			},
			commonFileNameOptions,
		],
		"check-file/folder-naming-convention": [
			"error",
			{
				// Kebab-case folders, matching client and shared (fact-types).
				"**/src/**/": "KEBAB_CASE",
			},
		],
	},
};

export default config;
