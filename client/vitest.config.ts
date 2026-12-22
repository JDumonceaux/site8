import { playwright } from "@vitest/browser-playwright";
import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.mts";

// Reuses vite.config.mts (plugins, tsconfig path aliases) and adds test setup.
export default defineConfig((env) =>
	mergeConfig(viteConfig(env), {
		test: {
			browser: {
				enabled: true,
				instances: [{ browser: "chromium" }],
				// Force 1x so geometry assertions don't depend on the host's display
				// scaling: at 250% Chromium snaps 1px borders to 0.8px and 3px to 2.8px.
				provider: playwright({
					launchOptions: { args: ["--force-device-scale-factor=1"] },
				}),
			},
			coverage: {
				exclude: [
					"node_modules/",
					"src/**/*.test.{ts,tsx}",
					"src/**/*.spec.{ts,tsx}",
				],
				provider: "v8",
				reporter: ["text", "json", "html"],
			},
			exclude: ["node_modules", "dist", ".maestro"],
			globals: true,
			include: ["src/**/*.{test,spec}.{ts,tsx}"],
			setupFiles: ["src/test/setup.ts"],
		},
	}),
);
