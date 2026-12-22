import pluginPerfectionist from "eslint-plugin-perfectionist";
import { commonPerfectionistRules } from "./eslint.config.perfectionist.common.mjs";

const config = {
	name: "Site8-perfectionist",
	plugins: {
		perfectionist: pluginPerfectionist,
	},
	rules: {
		...commonPerfectionistRules,
		"perfectionist/sort-imports": [
			"off",
			{
				fallbackSort: { type: "unsorted" },
				groups: ["external", "unknown"],
				newlinesBetween: 0,
				order: "asc",
				partitionByNewLine: false,
				type: "alphabetical",
			},
		],
		"perfectionist/sort-objects": ["warn", { order: "asc", type: "natural" }],
		"perfectionist/sort-union-types": [
			"error",
			{ order: "asc", type: "natural" },
		],
	},
};

export default config;
