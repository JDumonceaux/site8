// eslint.config.react.mjs
import eslintReact from "@eslint-react/eslint-plugin";
import pluginHooks from "eslint-plugin-react-hooks";

const { plugins: eslintReactPlugins, rules: eslintReactRules } =
	eslintReact.configs["recommended-typescript"];

const config = {
	name: "Site8-react",
	plugins: {
		...eslintReactPlugins,
		"react-hooks": pluginHooks,
	},
	rules: {
		...eslintReactRules,
		...pluginHooks.configs.recommended.rules,
	},
};

export default config;
