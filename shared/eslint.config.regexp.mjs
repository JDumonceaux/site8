import pluginRegexp from "eslint-plugin-regexp";
import { commonRegexpRules } from "./eslint.config.regexp.common.mjs";

const config = {
	name: "Site8-regexp",
	plugins: {
		regexp: pluginRegexp,
	},
	rules: {
		...pluginRegexp.configs.recommended.rules,
		...commonRegexpRules,
		"regexp/sort-character-class-elements": "warn",
	},
};

export default config;
