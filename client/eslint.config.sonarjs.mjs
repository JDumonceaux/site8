import pluginSonarjs from "eslint-plugin-sonarjs";

const config = {
	files: ["**/*.{js,jsx,ts,tsx,mjs,mts,cjs,cts}"],
	name: "Site8-sonarjs",
	plugins: {
		sonarjs: pluginSonarjs,
	},
	rules: {
		...pluginSonarjs.configs.recommended.rules,
		// Duplicate of the core complexity rule
		"sonarjs/cognitive-complexity": "off",
		// React components may return arbitrary ReactNode children.
		"sonarjs/function-return-type": "off",
		"sonarjs/no-commented-code": "warn",
		// Duplicate of @typescript-eslint/no-unused-vars
		"sonarjs/no-unused-vars": "off",
		"sonarjs/todo-tag": "warn",
	},
};

export default config;
