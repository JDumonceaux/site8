import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { analyzer } from "vite-bundle-analyzer";

// Using vite-bundle-analyzer for bundle analysis
const analyzePlugin: Plugin | undefined =
	process.env.ANALYZE === "true"
		? analyzer({
				analyzerMode: "static",
				openAnalyzer: false,
			})
		: undefined;

export default defineConfig(({ mode }) => ({
	build: {
		assetsDir: "assets",
		chunkSizeWarningLimit: 500,
		cssCodeSplit: true,
		outDir: "dist",
		// No manualChunks: the default split keeps route chunks lazy. A
		// per-feature split pulled six feature chunks into the first load.
		rolldownOptions: {
			output: {
				assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
				// Optimize asset names for caching
				chunkFileNames: "assets/js/[name]-[hash].js",
				entryFileNames: "assets/js/[name]-[hash].js",
			},
		},
		sourcemap: mode === "development",
		target: "es2025",
	},
	optimizeDeps: {
		include: [
			"react",
			"react-dom",
			"react-dom/client",
			"react-router-dom",
			"@tanstack/react-query",
			"styled-components",
		],
	},
	plugins: [
		react(),
		babel({ presets: [reactCompilerPreset()] }),
		analyzePlugin,
	].filter((p): p is Plugin => !!p),
	preview: {
		open: false,
		port: 4173,
		strictPort: false,
	},
	resolve: {
		dedupe: ["react", "react-dom", "react-router-dom"],
		// Path aliases (@app, @common, ...) come from tsconfig.json "paths".
		tsconfigPaths: true,
	},
	server: {
		proxy: {
			"/api": "http://localhost:3005",
		},
	},
}));
