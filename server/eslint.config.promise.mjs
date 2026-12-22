// eslint.config.promise.mjs (server)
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

		// Project-specific overrides (not included in recommended or with custom levels)
		...commonPromiseRules,
		// Disabled - Express middleware and library callbacks (CORS, error handlers) are legitimate uses
		"promise/prefer-await-to-callbacks": "off",
	},
};

export default config;
