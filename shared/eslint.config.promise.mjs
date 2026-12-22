import pluginPromise from "eslint-plugin-promise";
import { commonPromiseRules } from "./eslint.config.promise.common.mjs";

const config = {
	name: "Site8-promise",
	plugins: {
		promise: pluginPromise,
	},
	rules: {
		...pluginPromise.configs.recommended.rules,
		...commonPromiseRules,
		"promise/prefer-await-to-callbacks": "warn",
		"promise/prefer-catch": "warn",
	},
};

export default config;
