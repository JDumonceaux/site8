import pluginUnicorn from "eslint-plugin-unicorn";
import { commonUnicornRules } from "./eslint.config.unicorn.common.mjs";

const config = {
	name: "Site8-unicorn",
	plugins: {
		unicorn: pluginUnicorn,
	},
	rules: {
		...pluginUnicorn.configs.recommended.rules,
		// Avoid fixer conflicts with eslint-plugin-regexp on character class rewrites.
		"unicorn/better-regex": "off",
		"unicorn/consistent-class-member-order": "off",
		...commonUnicornRules,
	},
};

export default config;
