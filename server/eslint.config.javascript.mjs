// eslint.config.javascript.mjs
import js from "@eslint/js";
import { commonJavascriptRules } from "@site8/shared/eslint-config/javascript";
import { clientServerJavascriptRules } from "@site8/shared/eslint-config/javascript-client-server";
import globals from "globals";

const config = {
	files: ["**/*.{js,mjs}"],
	languageOptions: {
		ecmaVersion: "latest",
		globals: {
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
		...clientServerJavascriptRules,
	},
};

export default config;
