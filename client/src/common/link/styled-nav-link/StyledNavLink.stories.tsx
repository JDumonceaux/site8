import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import StyledNavLink from "./StyledNavLink";

const meta = {
	args: { children: "Places", to: "/places" },
	argTypes: {
		children: { control: "text" },
		to: { control: "text" },
		variant: { control: "inline-radio", options: ["light", "dark"] },
	},
	component: StyledNavLink,
	decorators: [
		(Story) => (
			<MemoryRouter initialEntries={["/places/1"]}>
				<Story />
			</MemoryRouter>
		),
	],
	title: "@common/StyledNavLink",
} satisfies Meta<typeof StyledNavLink>;
export default meta;
type Story = StoryObj<typeof meta>;

// The stories are shown at /places/1.
export const Active: Story = {};
export const Inactive: Story = { args: { children: "Trees", to: "/trees" } };
export const ExactMatchOnly: Story = { args: { end: true } };
export const Dark: Story = { args: { variant: "dark" } };
