import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import StyledLink from "./StyledLink";

const meta = {
	args: { children: "Places", to: "/places" },
	argTypes: {
		children: { control: "text" },
		to: { control: "text" },
		variant: { control: "inline-radio", options: ["light", "dark"] },
	},
	component: StyledLink,
	decorators: [
		(Story) => (
			<MemoryRouter initialEntries={["/places/1"]}>
				<Story />
			</MemoryRouter>
		),
	],
	title: "@common/StyledLink",
} satisfies Meta<typeof StyledLink>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Dark: Story = { args: { variant: "dark" } };
