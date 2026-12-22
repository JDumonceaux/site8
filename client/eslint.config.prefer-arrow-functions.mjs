// eslint.config.prefer-arrow-functions.mjs

import { commonPreferArrowFunctionRules } from "@site8/shared/eslint-config/prefer-arrow-functions";
import pluginArrow from "eslint-plugin-prefer-arrow-functions";

const config = {
	name: "Site8-prefer-arrow-functions",
	plugins: {
		"prefer-arrow-functions": pluginArrow,
	},
	rules: {
		// Prefer arrow functions: consistent style; allow flexibility via options
		...commonPreferArrowFunctionRules,
	},
};

export default config;
