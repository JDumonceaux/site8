// eslint.config.promise.mjs

import { commonPromiseRules } from "@site8/shared/eslint-config/promise";
import pluginPromise from "eslint-plugin-promise";

const config = {
	name: "Site8-promise",
	plugins: {
		promise: pluginPromise,
	},
	rules: {
		// Include recommended Promise rules
		...pluginPromise.configs.recommended.rules,

		// ============================================================================
		// Promise Rules - project overrides (not included in recommended or with custom levels)
		// ============================================================================
		...commonPromiseRules,
		"promise/prefer-await-to-callbacks": "warn",
		"promise/prefer-catch": "warn",
	},
};

export default config;
