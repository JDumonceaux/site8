import path from "node:path";
import { fileURLToPath } from "node:url";
import importPlugin from "eslint-plugin-import";
import { commonImportRules } from "./eslint.config.import.common.mjs";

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
		...importPlugin.configs.recommended.rules,
		...commonImportRules,
		"import/extensions": [
			"error",
			"ignorePackages",
			{
				js: "never",
				mjs: "always",
				ts: "never",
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
				allowObject: true,
			},
		],
		"import/no-cycle": ["error", { maxDepth: 3 }],
		"import/no-extraneous-dependencies": [
			"off",
			{
				devDependencies: [
					"**/*.test.{js,ts}",
					"**/*.spec.{js,ts}",
					"**/*.config.{js,mjs,ts}",
				],
				optionalDependencies: false,
				packageDir: "./",
				peerDependencies: false,
			},
		],
		"import/no-nodejs-modules": "off",
		"import/no-unassigned-import": "off",
		"import/no-unused-modules": ["off", { unusedExports: true }],
		"import/sort-imports": "off",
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
