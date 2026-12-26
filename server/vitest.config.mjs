import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		// Server modules validate the environment when they load. These values
		// only satisfy that check; tests must not call Gemini.
		env: {
			// Vitest sets this to "/", which the server rejects.
			BASE_URL: "http://localhost:3005",
			GEMINI_API_KEY: "AIzaTESTKEYFORUNITTESTSONLY00000000",
			NODE_ENV: "test",
		},
		environment: "node",
		include: ["src/**/*.test.ts"],
	},
});
