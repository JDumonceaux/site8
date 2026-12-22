export const commonIgnores = ["dist/**", "node_modules/**"];

export const commonTestRules = {
	// Test stubs often need no-op methods (clearCaches() {}).
	"@typescript-eslint/no-empty-function": "off",
	"@typescript-eslint/no-explicit-any": "off",
	// Mocks are often async to match the real API without awaiting anything.
	"@typescript-eslint/require-await": "off",
	// A feature's tests share fixtures, so they grow longer than source files.
	"max-lines": ["warn", { max: 800, skipBlankLines: true, skipComments: true }],
};
