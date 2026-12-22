// eslint.config.import.mjs

import path from "node:path";
import { fileURLToPath } from "node:url";
import { commonImportRules } from "@site8/shared/eslint-config/import";
import importPlugin from "eslint-plugin-import";

const configDirectory = path.dirname(fileURLToPath(import.meta.url));
const tsconfigPath = path.join(configDirectory, "tsconfig.eslint.json");

const config = {
	name: "Site8-import",
	plugins: {
		import: importPlugin,
	},
	rules: {
		// Include recommended Import rules
		...importPlugin.configs.recommended.rules,

		// ============================================================================
		// Import Plugin Rules
		// ============================================================================
		...commonImportRules,
		"import/extensions": [
			"error",
			"ignorePackages",
			{
				js: "never",
				jsx: "never",
				mjs: "always",
				ts: "never",
				tsx: "never",
			},
		],
		"import/no-anonymous-default-export": [
			"off",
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
		"import/no-cycle": ["error", { maxDepth: 10 }],
		"import/no-extraneous-dependencies": [
			"off",
			{
				devDependencies: [
					"**/*.test.{js,jsx,ts,tsx}",
					"**/*.spec.{js,jsx,ts,tsx}",
					"**/*.config.{js,mjs,ts}",
					"**/*.setup.{js,ts}",
					"**/setupTests.{js,ts}",
					"**/*.stories.{js,jsx,ts,tsx}",
					"vite.config.*",
					"vitest.config.*",
					"webpack.config.*",
				],
				optionalDependencies: false,
				packageDir: "./",
				peerDependencies: false,
			},
		],
		"import/no-nodejs-modules": "warn",
		"import/no-restricted-paths": [
			// Temporarily off to fix later
			"off",
			{
				zones: [
					{
						except: ["./auth"],
						from: "./src/feature",
						target: "./src/feature/auth",
					},
					{
						from: "./src/app",
						target: "./src/feature",
					},
					{
						from: ["./src/feature", "./src/app"],
						target: [
							"./src/common",
							"./src/components",
							"./src/hooks",
							"./src/lib",
							"./src/types",
						],
					},
				],
			},
		],
		"import/no-unassigned-import": [
			// Missing recommended rule
			"error",
			{
				allow: [
					"**/*.css",
					"**/*.scss",
					"**/*.sass",
					"**/*.less",
					"@testing-library/jest-dom",
				],
			},
		],
		// Seems to be problem
		"import/no-unused-modules": [
			// Missing recommended rule
			"off",
			{
				unusedExports: true,
			},
		],
		// using perfectionist for import sorting
		"import/sort-imports": "off",
	},
	settings: {
		"import/extensions": [".js", ".jsx", ".mjs", ".ts", ".tsx"], // Missing extensions setting
		"import/parsers": {
			"@typescript-eslint/parser": [".ts", ".tsx"],
		},
		"import/resolver": {
			node: {
				extensions: [".js", ".jsx", ".mjs", ".ts", ".tsx"], // Added .ts and .tsx
			},
			typescript: {
				alwaysTryTypes: true,
				project: tsconfigPath,
			},
		},
	},
};

export default config;
