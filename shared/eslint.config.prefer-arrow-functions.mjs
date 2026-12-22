import pluginArrow from "eslint-plugin-prefer-arrow-functions";
import { commonPreferArrowFunctionRules } from "./eslint.config.prefer-arrow-functions.common.mjs";

const config = {
	name: "Site8-prefer-arrow-functions",
	plugins: {
		"prefer-arrow-functions": pluginArrow,
	},
	rules: {
		...commonPreferArrowFunctionRules,
	},
};

export default config;
