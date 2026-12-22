// eslint.config.perfectionist.mjs

import { commonPerfectionistRules } from "@site8/shared/eslint-config/perfectionist";
import pluginPerfectionist from "eslint-plugin-perfectionist";

const config = {
	name: "Site8-perfectionist",
	plugins: {
		perfectionist: pluginPerfectionist,
	},
	rules: {
		...commonPerfectionistRules,
		// ============================================================================
		// Perfectionist Rules
		// ============================================================================
		"perfectionist/sort-imports": [
			"off",
			{
				customGroups: [
					{
						elementNamePattern: ["^react$", "^react-+"],
						groupName: "react",
						newlinesInside: 0,
						selector: "import",
					},
					{
						elementNamePattern: "^@radix-ui",
						groupName: "radix",
						newlinesInside: 0,
						selector: "import",
					},
					{
						elementNamePattern: "^@site8/",
						groupName: "internal",
						newlinesInside: 0,
						selector: "import",
					},
					{
						elementNamePattern: "^styled",
						groupName: "styled",
						newlinesInside: 0,
						selector: "import",
					},
				],
				fallbackSort: { type: "unsorted" },
				groups: [
					"react",
					{ newlinesBetween: 1 },
					"external",
					"radix",
					"unknown",
					{ newlinesBetween: 1 },
					"internal",
					{ newlinesBetween: 1 },
					"styled",
				],
				newlinesBetween: 0,
				order: "asc",
				partitionByNewLine: false,
				type: "alphabetical",
			},
		],
		"perfectionist/sort-jsx-props": [
			"error",
			{
				order: "asc",
				type: "natural",
			},
		],

		"perfectionist/sort-objects": [
			"warn",
			// @tanstack/query/mutation-property-order needs onMutate before onError
			// and onSettled, which alphabetical order would break.
			{
				type: "unsorted",
				useConfigurationIf: { callingFunctionNamePattern: "^useMutation$" },
			},
			{ order: "asc", type: "natural" },
		],
		"perfectionist/sort-union-types": [
			"error",
			{ order: "asc", type: "natural" },
		],
	},
};

export default config;
