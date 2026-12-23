// eslint.config.import.mjs
import path from "node:path";
import { fileURLToPath } from "node:url";
import { commonImportRules } from "@site8/shared/eslint-config/import";
import importPlugin from "eslint-plugin-import";

const tsconfigPath = path.join(
	path.dirname(fileURLToPath(import.meta.url)),
	"tsconfig.json",
);

const config = {
	name: "Site8-import",
	plugins: {
		import: importPlugin,
	},
	rules: {
		// Include recommended Import rules
		...importPlugin.configs.recommended.rules,

		// ============================================================================
		// Import Plugin Rules (mirrored from client)
		// ============================================================================
		...commonImportRules,
		"import/extensions": [
			"error",
			"ignorePackages",
			{
				js: "always",
				mjs: "always",
				ts: "never",
			},
		],
		"import/no-anonymous-default-export": [
			"warn",
			{
				allowAnonymousClass: false,
				allowAnonymousFunction: false,
				allowArray: false,
				allowArrowFunction: false,
				allowCallExpression: true,
				allowLiteral: false,
				allowNew: false,
				allowObject: true, // Allow for ESLint config files and simple exports
			},
		],
		// False errors
		"import/no-cycle": "off",
		"import/no-extraneous-dependencies": [
			"error",
			{
				devDependencies: [
					"**/*.test.{js,ts}",
					"**/*.spec.{js,ts}",
					"**/eslint.config.*.{js,mjs}",
					"eslint.config.{js,mjs}",
					"vitest.config.{js,mjs,ts}",
				],
				optionalDependencies: false,
				peerDependencies: false,
			},
		],
		// Not applicable in our codebase
		"import/no-nodejs-modules": "off",
		"import/no-restricted-paths": [
			"error",
			{
				zones: [
					{
						from: "./src/app",
						target: "./src/feature",
					},
					{
						from: ["./src/feature", "./src/app"],
						target: ["./src/lib", "./src/utils"],
					},
				],
			},
		],
		"import/no-unassigned-import": "error",
	},
	settings: {
		"import/extensions": [".js", ".mjs", ".ts"],
		"import/parsers": {
			"@typescript-eslint/parser": [".ts"],
		},
		"import/resolver": {
			node: {
				extensions: [".js", ".mjs", ".ts"],
			},
			typescript: {
				alwaysTryTypes: true,
				project: tsconfigPath,
			},
		},
	},
};

export default config;
