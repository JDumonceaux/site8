// eslint.config.prefer-arrow-functions.mjs
import { commonPreferArrowFunctionRules } from "@site8/shared/eslint-config/prefer-arrow-functions";
import pluginArrow from "eslint-plugin-prefer-arrow-functions";

const config = [
	{
		name: "Site8-prefer-arrow-functions",
		plugins: {
			"prefer-arrow-functions": pluginArrow,
		},
		rules: {
			...commonPreferArrowFunctionRules,
		},
	},
	// Disable for server middleware/config where callbacks are framework requirements
	{
		files: ["src/server.ts"],
		name: "Site8-prefer-arrow-functions-server-override",
		rules: {
			"prefer-arrow-functions/prefer-arrow-functions": "off",
		},
	},
];

export default config;
