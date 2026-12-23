import {
	commonIgnores,
	commonTestRules,
} from "@site8/shared/eslint-config/common";
import { commonJavascriptRules } from "@site8/shared/eslint-config/javascript";

import checkFileConfig from "./eslint.config.check-file.mjs";
import importConfig from "./eslint.config.import.mjs";
import jsConfig from "./eslint.config.javascript.mjs";
import nodeConfig from "./eslint.config.node.mjs";
import perfectionistConfig from "./eslint.config.perfectionist.mjs";
import preferArrowConfig from "./eslint.config.prefer-arrow-functions.mjs";
import promiseConfig from "./eslint.config.promise.mjs";
import regexpConfig from "./eslint.config.regexp.mjs";
import securityConfig from "./eslint.config.security.mjs";
import sonarjsConfig from "./eslint.config.sonarjs.mjs";
import tsConfig from "./eslint.config.typescript.mjs";
import unicornConfig from "./eslint.config.unicorn.mjs";
import vitestConfig from "./eslint.config.vitest.mjs";

// The shared for..in / label / with selectors. A later no-restricted-syntax
// setting replaces an earlier one, so every override below repeats them.
const [, ...commonRestrictedSyntax] =
	commonJavascriptRules["no-restricted-syntax"];

const serviceAndResponseSyntax = [
	{
		message:
			"Instantiate services via ServiceFactory.get*Service() factory functions instead of using 'new <Service>()'.",
		selector: "NewExpression[callee.name=/Service$/]",
	},
	{
		message:
			"Use ResponseHelper methods (ok/created/badRequest/notFound/...) instead of res.json()/res.send() in route handlers.",
		selector:
			"MemberExpression[object.name='res'][property.name=/^(json|send)$/]",
	},
];

const config = [
	{
		ignores: [...commonIgnores, "*.d.ts", "temp/**"],
	},
	importConfig,
	tsConfig,
	checkFileConfig,
	securityConfig,
	regexpConfig,
	nodeConfig,
	sonarjsConfig,
	perfectionistConfig,
	...preferArrowConfig,
	promiseConfig,
	jsConfig,
	unicornConfig,
	vitestConfig,
	// Enforce preferred service usage and response helpers for server routes
	{
		files: ["src/**/*.ts"],
		name: "ServiceFactory-and-ResponseHelper-rules",
		rules: {
			"no-restricted-syntax": [
				"error",
				...commonRestrictedSyntax,
				...serviceAndResponseSyntax,
			],
		},
	},
	// Handlers must not chain res.status(...).json() either. Middleware and
	// ResponseHelper itself do, so this covers feature code only.
	{
		files: ["src/feature/**/*.ts"],
		name: "ResponseHelper-status-chain-rule",
		rules: {
			"no-restricted-syntax": [
				"error",
				...commonRestrictedSyntax,
				...serviceAndResponseSyntax,
				{
					message:
						"Use ResponseHelper methods instead of res.status(...).json()/send().",
					selector:
						"MemberExpression[property.name=/^(json|send)$/][object.callee.object.name='res'][object.callee.property.name='status']",
				},
			],
		},
	},
	// ServiceFactory is the one file in utils that legitimately instantiates
	// services with `new` and imports directly from features — exempt it.
	{
		files: ["src/utils/ServiceFactory.ts"],
		name: "ServiceFactory-exceptions",
		rules: {
			"import/no-restricted-paths": "off",
			"no-restricted-syntax": ["error", ...commonRestrictedSyntax],
			"no-secrets/no-secrets": "off",
		},
	},
	{
		// Fixtures hold setup shared by several test files of one feature.
		files: ["**/*.test.ts", "**/*.spec.ts", "**/*.fixture.ts"],
		name: "Site8-tests",
		rules: {
			...commonTestRules,
			// Tests build services and routers directly against test databases.
			"@typescript-eslint/no-floating-promises": "off",
			// Promise.withResolvers<void>() is the usual deferred signal in tests.
			"@typescript-eslint/no-invalid-void-type": "off",
			// Mock and row values are untyped (mock.calls[0][0], .all() rows).
			"@typescript-eslint/no-unsafe-argument": "off",
			"@typescript-eslint/no-unsafe-assignment": "off",
			"@typescript-eslint/no-unsafe-call": "off",
			"@typescript-eslint/no-unsafe-member-access": "off",
			// Server-close callbacks settle promises with `error ? reject(error) : resolve()`.
			"@typescript-eslint/no-unused-expressions": "off",
			// Tests index into results (const value = rows[0]) for readability.
			"@typescript-eslint/prefer-destructuring": "off",
			// Fixtures export per-test state (let database) that beforeEach resets.
			"import/no-mutable-exports": "off",
			"import/no-restricted-paths": "off",
			// describe > it > callback nesting is the normal test shape.
			"max-nested-callbacks": "off",
			// Fixture setup reads and writes files synchronously.
			"n/no-sync": "off",
			"n/no-unsupported-features/node-builtins": "off",
			// Test steps run in order on purpose (sequential requests and writes).
			"no-await-in-loop": "off",
			/// Server listen/close wrappers return the callback call from the executor.
			"no-promise-executor-return": "off",
			"no-restricted-syntax": ["error", ...commonRestrictedSyntax],
			// Fixture names and search strings look like high-entropy secrets.
			"no-secrets/no-secrets": "off",
			// Tests build deferred promises to control when mocks resolve.
			"promise/avoid-new": "off",
			// Tests read and write temp directories and spin up bare express() apps.
			"security/detect-non-literal-fs-filename": "off",
			// Test regexes only match fixture text.
			"security/detect-unsafe-regex": "off",
			// Nested ternaries pick fixture variants inline.
			"sonarjs/no-nested-conditional": "off",
			"sonarjs/x-powered-by": "off",
			// Helpers sit inside describe/it so they read next to the fixture they use.
			"unicorn/consistent-function-scoping": "off",
			// (await request(app).get(...)).body is the common supertest form.
			"unicorn/no-await-expression-member": "off",
			// beforeEach resets shared fixtures (let database = ...).
			"unicorn/no-top-level-assignment-in-function": "off",
			// Results are unpacked inline ({ createdEventIds: [eventId] }).
			"unicorn/no-unreadable-object-destructuring": "off",
			// Fixture numbers such as IDs and dates read better without separators.
			"unicorn/numeric-separators-style": "off",
		},
	},
];

export default config;
