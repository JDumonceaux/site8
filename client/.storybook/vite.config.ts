import { defineConfig, mergeConfig } from "vite";
import viteConfig from "../vite.config.mts";

// The app's Vite config without public/. Its images are over 1 GB, and
// Storybook would copy them into every static build.
export default defineConfig((env) =>
	mergeConfig(viteConfig(env), { publicDir: false }),
);
