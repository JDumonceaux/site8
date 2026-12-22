const commonSecurityRules = {
	"security/detect-buffer-noassert": "error",
	"security/detect-disable-mustache-escape": "error",
	"security/detect-eval-with-expression": "error",
	"security/detect-new-buffer": "error",
	"security/detect-no-csrf-before-method-override": "error",
	"security/detect-non-literal-regexp": "warn",
	"security/detect-object-injection": "off",
	"security/detect-pseudoRandomBytes": "error",
	"security/detect-unsafe-regex": "error",
};

/**
 * Builds the security config. Each package passes its own plugin instances
 * so ESLint never sees two different objects for the same plugin name.
 * `rules` holds package-specific overrides and is applied last.
 */
export const createSecurityConfig = ({
	pluginNoSecrets,
	pluginSecurity,
	rules = {},
}) => ({
	name: "Site8-security",
	plugins: {
		"no-secrets": pluginNoSecrets,
		security: pluginSecurity,
	},
	rules: {
		...pluginSecurity.configs.recommended.rules,
		"no-secrets/no-secrets": "error",
		...commonSecurityRules,
		...rules,
	},
});
