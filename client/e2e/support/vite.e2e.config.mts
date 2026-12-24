import { defineConfig, mergeConfig } from "vite";
import viteConfig from "../../vite.config.mts";

// The app's Vite config with its own cache folder, so the test server never
// shares one with a dev server that is already running.
export default defineConfig((env) =>
	mergeConfig(viteConfig(env), { cacheDir: "node_modules/.vite-e2e" }),
);
