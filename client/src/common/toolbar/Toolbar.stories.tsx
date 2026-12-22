import IconButton from "@common/button/icon-button/IconButton";
import { AddIcon, SaveIcon, SearchIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import Toolbar from "./Toolbar";

const actions = (
	<>
		<IconButton aria-label="Add">
			<AddIcon isAriaHidden={true} />
		</IconButton>
		<IconButton aria-label="Search">
			<SearchIcon isAriaHidden={true} />
		</IconButton>
		<IconButton aria-label="Save">
			<SaveIcon isAriaHidden={true} />
		</IconButton>
	</>
);

const meta = {
	args: { children: actions, label: "Page actions" },
	component: Toolbar,
	title: "@common/Toolbar",
} satisfies Meta<typeof Toolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docked: Story = { args: { variant: "docked" } };
export const Floating: Story = { args: { variant: "floating" } };
export const Vertical: Story = {
	args: { orientation: "vertical", variant: "floating" },
};
export const Vibrant: Story = {
	args: { color: "vibrant", variant: "floating" },
};
