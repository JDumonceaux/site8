// eslint.config.javascript.mjs
import js from "@eslint/js";
import { commonJavascriptRules } from "@site8/shared/eslint-config/javascript";
import { clientServerJavascriptRules } from "@site8/shared/eslint-config/javascript-client-server";
import globals from "globals";

export default {
	files: ["**/*.{js,jsx,mjs}"],
	ignores: [
		"dist/**",
		"node_modules/**",
		"build/**",
		"public/**",
		"coverage/**",
		"stats.html",
	],
	languageOptions: {
		ecmaVersion: "latest",
		globals: {
			...globals.browser,
			...globals.es2021,
		},
		parserOptions: {
			ecmaFeatures: {
				jsx: true,
			},
		},
		sourceType: "module",
	},
	linterOptions: {
		reportUnusedDisableDirectives: "error",
	},
	name: "Site8-javascript",
	plugins: {
		"@eslint/js": js,
	},
	rules: {
		...js.configs.recommended.rules,
		...commonJavascriptRules,
		...clientServerJavascriptRules,
	},
};
