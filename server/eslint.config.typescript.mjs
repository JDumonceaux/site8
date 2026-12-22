// eslint.config.typescript.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { commonJavascriptRules } from "@site8/shared/eslint-config/javascript";
import { clientServerJavascriptRules } from "@site8/shared/eslint-config/javascript-client-server";
import {
	commonTypescriptRules,
	createCoreRulesForTypescript,
} from "@site8/shared/eslint-config/typescript";
import pluginTypescript from "@typescript-eslint/eslint-plugin";
import typescriptParser from "@typescript-eslint/parser";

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
			clientServerJavascriptRules,
		),
		...pluginTypescript.configs["recommended-type-checked"].rules,
		...commonTypescriptRules,
		"@typescript-eslint/class-methods-use-this": "off",
		"@typescript-eslint/naming-convention": "off",
		// Express accepts async handlers, so only the void-return check is skipped.
		"@typescript-eslint/no-misused-promises": [
			"error",
			{ checksVoidReturn: false },
		],
		// Too restrictive for server checks
		"@typescript-eslint/no-unnecessary-condition": "off",
		"@typescript-eslint/unbound-method": "error",
		"@typescript-eslint/unified-signatures": "error",
	},
};

export default config;
