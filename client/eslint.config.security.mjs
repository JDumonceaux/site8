import { createSecurityConfig } from "@site8/shared/eslint-config/security";
import pluginNoSecrets from "eslint-plugin-no-secrets";
import pluginSecurity from "eslint-plugin-security";

export default createSecurityConfig({
	pluginNoSecrets,
	pluginSecurity,
	rules: {
		"no-secrets/no-secrets": [
			"error",
			{
				ignoreContent: [
					String.raw`^https://fonts\.googleapis\.com/`,
					String.raw`^https://player\.vimeo\.com/`,
				],
			},
		],
		"security/detect-child-process": "error",
	},
});
