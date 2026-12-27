import { MATERIAL_VARIANTS, SIZES } from "@common/button/buttonVariants";
import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import { expect, within } from "storybook/test";
import LinkButton from "./LinkButton";

const meta = {
	args: { children: "View person", to: "/person/1" },
	argTypes: {
		children: { control: "text" },
		size: { control: "select", options: SIZES },
		target: { control: "select", options: [undefined, "_self", "_blank"] },
		to: { control: "text" },
		variant: { control: "select", options: MATERIAL_VARIANTS },
	},
	component: LinkButton,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	title: "@common/LinkButton",
} satisfies Meta<typeof LinkButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Variants: Story = {
	render: (args) => (
		<div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
			{MATERIAL_VARIANTS.map((variant) => (
				<LinkButton key={variant} {...args} variant={variant}>
					{variant}
				</LinkButton>
			))}
		</div>
	),
};
export const LongLabel: Story = {
	args: { children: "View this person and all of their recorded events" },
};
export const AccessibleName: Story = {
	args: { "aria-label": "View Jane Doe", children: "View" },
};
export const NewTab: Story = {
	args: { children: "Open in new tab", target: "_blank" },
	play: async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole("link")).toHaveAttribute(
			"rel",
			"noopener noreferrer",
		);
	},
};

export const NewTabWithCustomRel: Story = {
	args: { children: "Open in new tab", rel: "external", target: "_blank" },
	play: async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole("link")).toHaveAttribute(
			"rel",
			"noopener noreferrer external",
		);
	},
};
