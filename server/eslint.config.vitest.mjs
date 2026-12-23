import pluginVitest from "@vitest/eslint-plugin";

const TEST_FILE_GLOBS = [
	"**/*.test.ts",
	"**/*.test.tsx",
	"**/*.spec.ts",
	"**/*.spec.tsx",
];

const config = {
	files: TEST_FILE_GLOBS,
	languageOptions: {
		globals: {
			...pluginVitest.configs.env.languageOptions.globals,
		},
	},
	name: "Site8-vitest",
	plugins: {
		vitest: pluginVitest,
	},
	rules: {
		...pluginVitest.configs.recommended.rules,
	},
};

export default config;
