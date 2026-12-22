import pluginNoSecrets from "eslint-plugin-no-secrets";
import pluginSecurity from "eslint-plugin-security";
import { createSecurityConfig } from "./eslint.config.security.common.mjs";

export default createSecurityConfig({
	pluginNoSecrets,
	pluginSecurity,
	rules: {
		"security/detect-child-process": "error",
	},
});
