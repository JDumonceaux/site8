import type { Preview } from "@storybook/react";
import { createElement } from "react";
import "../src/styles/reset.css";
import "../src/styles/theme.css";
import "../src/styles/main.css";

const preview: Preview = {
	decorators: [
		(Story, context) => {
			const colorScheme = String(context.globals.colorScheme);
			// Set on the root so content portalled to the body follows the toolbar.
			document.documentElement.style.colorScheme = colorScheme;
			return createElement(
				"div",
				{
					className: colorScheme,
					style: {
						background: "var(--md-sys-color-surface)",
						color: "var(--md-sys-color-on-surface)",
						minHeight: "100vh",
						padding: "2rem",
					},
				},
				createElement(
					"div",
					{ style: { margin: "0 auto", maxWidth: 480 } },
					createElement(Story),
				),
			);
		},
	],
	globalTypes: {
		colorScheme: {
			description: "Preview the application color scheme",
			toolbar: {
				icon: "circlehollow",
				items: ["light", "dark"],
			},
		},
	},
	initialGlobals: { colorScheme: "light" },
	parameters: { layout: "fullscreen" },
};

export default preview;
