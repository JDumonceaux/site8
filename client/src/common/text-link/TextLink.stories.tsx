import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import { expect, fn, userEvent, within } from "storybook/test";
import TextLink from "./TextLink";

const meta = {
	args: { onClick: fn(), text: "View person" },
	argTypes: {
		href: { control: "text" },
		icon: { control: false },
		isDisabled: { control: "boolean" },
		size: { control: "select", options: [undefined, "sm", "md", "lg"] },
		target: { control: "select", options: [undefined, "_self", "_blank"] },
		text: { control: "text" },
		to: { control: "text" },
		tooltip: { control: "text" },
	},
	component: TextLink,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	title: "@common/TextLink",
} satisfies Meta<typeof TextLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Route: Story = { args: { to: "/person/1" } };
export const ExternalNewTab: Story = {
	args: {
		href: "https://example.com",
		target: "_blank",
		text: "Open in new tab",
	},
	play: async ({ canvasElement }) => {
		await expect(within(canvasElement).getByRole("link")).toHaveAttribute(
			"rel",
			"noopener noreferrer",
		);
	},
};
export const WithTooltip: Story = {
	args: { to: "/person/1", tooltip: "Opens the person page" },
};

// Without a destination the link is a button, but must still look like a link.
export const Action: Story = {
	args: { text: "Show more" },
	play: async ({ args, canvasElement }) => {
		await userEvent.click(within(canvasElement).getByRole("button"));
		await expect(args.onClick).toHaveBeenCalledOnce();
	},
};
export const DisabledRoute: Story = {
	args: { isDisabled: true, to: "/person/1" },
	play: async ({ canvasElement }) => {
		const link = within(canvasElement).getByRole("link");
		await expect(link).toHaveAttribute("aria-disabled", "true");
		await expect(link).not.toHaveAttribute("href");
	},
};
export const DisabledAction: Story = {
	args: { isDisabled: true, text: "Show more" },
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<div style={{ alignItems: "start", display: "grid", gap: 16 }}>
			{(["sm", "md", "lg"] as const).map((size) => (
				<div key={size} style={{ display: "flex", gap: 24 }}>
					<TextLink size={size} text={`Link ${size}`} to="/person/1" />
					<TextLink size={size} text={`Action ${size}`} />
				</div>
			))}
		</div>
	),
};
export const InSentence: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<p>
			See <TextLink text="Jane Doe" to="/person/1" /> or{" "}
			<TextLink text="show more" /> to continue.
		</p>
	),
};
