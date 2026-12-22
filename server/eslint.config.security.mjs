import { createSecurityConfig } from "@site8/shared/eslint-config/security";
import pluginNoSecrets from "eslint-plugin-no-secrets";
import pluginSecurity from "eslint-plugin-security";

export default createSecurityConfig({
	pluginNoSecrets,
	pluginSecurity,
	rules: {
		// Server code may legitimately spawn processes.
		"security/detect-child-process": "warn",
	},
});
