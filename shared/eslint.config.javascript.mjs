import js from "@eslint/js";
import globals from "globals";
import { commonJavascriptRules } from "./eslint.config.javascript.common.mjs";

const config = {
	files: ["**/*.{js,mjs}"],
	ignores: ["dist/**", "node_modules/**"],
	languageOptions: {
		ecmaVersion: "latest",
		globals: {
			...globals.es2021,
			...globals.node,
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
	},
};

export default config;
