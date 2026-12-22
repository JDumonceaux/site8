export const commonPerfectionistRules = {
	"perfectionist/sort-array-includes": [
		"error",
		{ order: "asc", type: "natural" },
	],
	// Off: @typescript-eslint/member-ordering owns class member order, and the
	// two rules report conflicting orders for the same members.
	"perfectionist/sort-classes": "off",
	"perfectionist/sort-enums": ["error", { order: "asc", type: "natural" }],
	// Off: conflicts with Biome's assist/source/organizeImports export sorting
	// (packages-before-paths), which is the winning policy. Each tool's --fix
	// reversed the other's. Decided 2026-11-06.
	"perfectionist/sort-exports": "off",
	"perfectionist/sort-interfaces": ["error", { order: "asc", type: "natural" }],
	"perfectionist/sort-maps": ["error", { order: "asc", type: "natural" }],
	"perfectionist/sort-named-exports": [
		"error",
		{ order: "asc", type: "natural" },
	],
	// Off: conflicts with Biome's assist/source/organizeImports named-import
	// sorting (case-sensitive vs perfectionist's case-insensitive natural sort);
	// Biome is the winning policy per the 2026-11-06 sort-exports decision.
	"perfectionist/sort-named-imports": "off",
	"perfectionist/sort-object-types": [
		"error",
		{ order: "asc", type: "natural" },
	],
	"perfectionist/sort-sets": ["error", { order: "asc", type: "natural" }],
	"perfectionist/sort-switch-case": [
		"error",
		{ order: "asc", type: "natural" },
	],
};
