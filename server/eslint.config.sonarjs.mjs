import pluginSonarjs from "eslint-plugin-sonarjs";

const config = {
	files: ["**/*.{js,mjs,cjs,ts,mts,cts}"],
	name: "Site8-sonarjs",
	plugins: {
		sonarjs: pluginSonarjs,
	},
	rules: {
		...pluginSonarjs.configs.recommended.rules,
		// Duplicate of @typescript-eslint/no-unused-vars
		"sonarjs/no-unused-vars": "off",
		"sonarjs/todo-tag": "warn",
		"sonarjs/unused-named-groups": "off",
	},
};

export default config;
