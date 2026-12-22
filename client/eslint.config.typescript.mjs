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

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const tsconfigPath = path.join(configDirectory, "tsconfig.eslint.json");

const config = {
	files: ["**/*.{ts,tsx,mts,cts}"],
	languageOptions: {
		ecmaVersion: "latest",
		parser: typescriptParser,
		parserOptions: {
			ecmaFeatures: { jsx: true },
			project: tsconfigPath,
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
		"@typescript-eslint/no-unused-vars": [
			"error",
			{ argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
		],
	},
	settings: {
		react: { version: "detect" },
	},
};

export default config;
