import { commonUnicornRules } from "@site8/shared/eslint-config/unicorn";
import pluginUnicorn from "eslint-plugin-unicorn";

const config = {
	name: "Site8-unicorn",
	plugins: {
		unicorn: pluginUnicorn,
	},
	rules: {
		...pluginUnicorn.configs.recommended.rules,
		// Conflicts with @typescript-eslint/member-ordering in this project.
		"unicorn/consistent-class-member-order": "off",
		...commonUnicornRules,
	},
};

export default config;
