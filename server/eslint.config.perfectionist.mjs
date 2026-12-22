import { commonPerfectionistRules } from "@site8/shared/eslint-config/perfectionist";
// eslint.config.perfectionist.mjs
import pluginPerfectionist from "eslint-plugin-perfectionist";

const config = {
	name: "Site8-perfectionist",
	plugins: {
		perfectionist: pluginPerfectionist,
	},
	rules: {
		...commonPerfectionistRules,
		// Import order is handled by Biome's organizeImports.
		"perfectionist/sort-imports": "off",
		"perfectionist/sort-objects": ["warn", { order: "asc", type: "natural" }],
		// too restrictive for now
		"perfectionist/sort-union-types": "off",
	},
};

export default config;
