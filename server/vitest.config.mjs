import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Server modules validate the environment when they load. These values
		// only satisfy that check; tests must not call Gemini.
		env: {
			GEMINI_API_KEY: "AIzaTESTKEYFORUNITTESTSONLY00000000",
			NODE_ENV: "test",
		},
		environment: "node",
		include: ["src/**/*.test.ts"],
	},
});
