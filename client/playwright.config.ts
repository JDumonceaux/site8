import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: the real client and API, run on a throwaway copy of the
// server data (see e2e/support/startApi.mjs). Run with "npm run test:e2e".

// The API allows only localhost:3000, 5173 and 3005 in development, and
// 5173 and 3005 are the usual dev servers, so the client uses 3000.
const CLIENT_PORT = 3000;
const API_PORT = 3105;
const E2E_ROOT = path.join(os.tmpdir(), "site8-e2e");

// Specs read the copied data files from here.
process.env.E2E_ROOT = E2E_ROOT;

export default defineConfig({
	// The dev server compiles each page on its first visit, React Compiler
	// included, which can take longer than the default 5 seconds.
	expect: { timeout: 15_000 },
	forbidOnly: Boolean(process.env.CI),
	// The specs share one copy of the data, so they run one at a time.
	fullyParallel: false,
	globalTeardown: "./e2e/support/teardown.mjs",
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	reporter: "list",
	testDir: "e2e",
	use: {
		baseURL: `http://localhost:${String(CLIENT_PORT)}`,
		trace: "retain-on-failure",
	},
	webServer: [
		{
			command: "node e2e/support/startApi.mjs",
			env: { E2E_ROOT, PORT: String(API_PORT) },
			// Never reuse a running API: it would be serving the real data.
			reuseExistingServer: false,
			timeout: 120_000,
			url: `http://localhost:${String(API_PORT)}/api/travel`,
		},
		{
			command: `npx vite --config e2e/support/vite.e2e.config.mts --port ${String(CLIENT_PORT)} --strictPort`,
			env: {
				VITE_API_URL: `http://localhost:${String(API_PORT)}/api`,
				VITE_USE_AUTH: "false",
			},
			reuseExistingServer: false,
			timeout: 120_000,
			url: `http://localhost:${String(CLIENT_PORT)}`,
		},
	],
	workers: 1,
});
