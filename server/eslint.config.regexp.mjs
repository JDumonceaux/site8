// eslint.config.regexp.mjs
import { commonRegexpRules } from "@site8/shared/eslint-config/regexp";
import pluginRegexp from "eslint-plugin-regexp";

const config = {
	name: "Site8-regexp",
	plugins: {
		regexp: pluginRegexp,
	},
	rules: {
		...pluginRegexp.configs.recommended.rules,
		...commonRegexpRules,
	},
};

export default config;
