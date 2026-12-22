import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import pluginTypescript from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";
import { commonJavascriptRules } from "./eslint.config.javascript.common.mjs";
import {
	commonTypescriptRules,
	createCoreRulesForTypescript,
} from "./eslint.config.typescript.common.mjs";

// Anchor tsconfig to this file so linting works from any working directory.
const configDirectory = path.dirname(fileURLToPath(import.meta.url));

const config = {
	files: ["**/*.{ts,mts,cts}"],
	languageOptions: {
		ecmaVersion: "latest",
		parser: typescriptParser,
		parserOptions: {
			project: "./tsconfig.eslint.json",
			tsconfigRootDir: configDirectory,
		},
		sourceType: "module",
	},
	linterOptions: {
		reportUnusedDisableDirectives: "error",
	},
	name: "Site8-ts-eslint-config",
	plugins: {
		"@typescript-eslint": pluginTypescript,
	},
	rules: {
		...createCoreRulesForTypescript(
			pluginTypescript,
			js.configs.recommended.rules,
			commonJavascriptRules,
		),
		...pluginTypescript.configs["recommended-type-checked"].rules,
		...commonTypescriptRules,
	},
};

export default config;
