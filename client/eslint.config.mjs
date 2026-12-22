import {
	commonIgnores,
	commonTestRules,
} from "@site8/shared/eslint-config/common";
import { commonPreferArrowFunctionRules } from "@site8/shared/eslint-config/prefer-arrow-functions";
import checkFileConfig from "./eslint.config.check-file.mjs";
import importConfig from "./eslint.config.import.mjs";
import javascriptConfig from "./eslint.config.javascript.mjs";
import jsxA11yConfig from "./eslint.config.jsx-a11y.mjs";
import perfectionistConfig from "./eslint.config.perfectionist.mjs";
import performanceConfig from "./eslint.config.performance.mjs";
import preferArrowConfig from "./eslint.config.prefer-arrow-functions.mjs";
import promiseConfig from "./eslint.config.promise.mjs";
import reactConfig from "./eslint.config.react.mjs";
import reactEffectConfig from "./eslint.config.react-effect.mjs";
import reactQueryConfig from "./eslint.config.react-query.mjs";
import reactRefreshConfig from "./eslint.config.react-refresh.mjs";
import regexpConfig from "./eslint.config.regexp.mjs";
import securityConfig from "./eslint.config.security.mjs";
import sonarjsConfig from "./eslint.config.sonarjs.mjs";
import tsConfig from "./eslint.config.typescript.mjs";
import unicornConfig from "./eslint.config.unicorn.mjs";
import vitestConfig from "./eslint.config.vitest.mjs";

const config = [
	// Ignore generated/vendor files
	{
		ignores: [...commonIgnores, "stats.html", "storybook-static/**"],
	},
	javascriptConfig,
	checkFileConfig,
	importConfig,
	preferArrowConfig,
	securityConfig,
	regexpConfig,
	sonarjsConfig,
	reactQueryConfig,
	jsxA11yConfig,
	perfectionistConfig,
	promiseConfig,
	reactConfig,
	reactRefreshConfig,
	reactEffectConfig,
	performanceConfig,
	tsConfig,
	unicornConfig,
	vitestConfig,
	// Config files run in Node and live outside the src folder conventions.
	{
		files: ["*.{mjs,mts,ts}", ".storybook/**"],
		rules: {
			"check-file/folder-naming-convention": "off",
			"import/no-nodejs-modules": "off",
		},
	},
	// SVG icons use role="img"; replacing them with img elements would change rendering.
	{
		files: ["src/common/icons/**/*.tsx"],
		rules: {
			"jsx-a11y/prefer-tag-over-role": "off",
		},
	},
	// Site8: react-router hooks and Link come from react-router-dom.
	{
		files: ["src/**/*.{ts,tsx}"],
		rules: {
			"@typescript-eslint/no-restricted-imports": [
				"error",
				{
					paths: [
						{
							importNames: [
								"useLocation",
								"useHistory",
								"useParams",
								"useRouteMatch",
								"Link",
							],
							message: "Import from react-router-dom instead of react-router.",
							name: "react-router",
						},
					],
				},
			],
		},
	},
	// Relax rules for test files
	{
		files: [
			"**/*.test.ts",
			"**/*.test.tsx",
			"**/*.spec.ts",
			"**/*.spec.tsx",
			"**/*.stories.ts",
			"**/*.stories.tsx",
		],
		rules: {
			...commonTestRules,
			// waitFor(() => expect(...)) is the idiomatic Testing Library form.
			"@typescript-eslint/no-confusing-void-expression": "off",
			// Mock call arguments are untyped (mock.calls[0][0]).
			"@typescript-eslint/no-unsafe-argument": "off",
			"@typescript-eslint/no-unsafe-assignment": "off",
			"@typescript-eslint/no-unsafe-call": "off",
			"@typescript-eslint/no-unsafe-member-access": "off",
			// Tests index into results (const value = rows[0]) for readability.
			"@typescript-eslint/prefer-destructuring": "off",
			// vi.mock calls are hoisted, so imports below them are fine.
			"import/first": "off",
			// Fixture markup and mocks use roles to stand in for real elements.
			"jsx-a11y/prefer-tag-over-role": "off",
			// Fixtures hold long IDs, tokens and URLs that are not secrets.
			"no-secrets/no-secrets": "off",
			"react-refresh/only-export-components": "off",
			// Fixture numbers such as IDs read better without separators.
			"unicorn/numeric-separators-style": "off",
			// Tests query the whole rendered document, not a scoped root.
			"unicorn/prefer-scoped-selector": "off",
			// Test errors are thrown to fail fast, not to signal a type problem.
			"unicorn/prefer-type-error": "off",
			// Fixtures spell characters as \uXXXX escapes on purpose.
			"unicorn/prefer-unicode-code-point-escapes": "off",
		},
	},
	// Story render functions need a PascalCase name (function Render) so the
	// hooks rules treat them as components.
	{
		files: ["**/*.stories.tsx"],
		rules: {
			"prefer-arrow-functions/prefer-arrow-functions": [
				"warn",
				{
					...commonPreferArrowFunctionRules[
						"prefer-arrow-functions/prefer-arrow-functions"
					][1],
					allowNamedFunctions: "only-expressions",
				},
			],
		},
	},
];

export default config;
