import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
	core: { disableTelemetry: true },
	framework: {
		name: "@storybook/react-vite",
		options: { builder: { viteConfigPath: ".storybook/vite.config.ts" } },
	},
	// The only files from public/ that the stories use; see vite.config.ts.
	staticDirs: [{ from: "../public/fonts", to: "/fonts" }],
	stories: ["../src/common/**/*.stories.tsx"],
};

export default config;
