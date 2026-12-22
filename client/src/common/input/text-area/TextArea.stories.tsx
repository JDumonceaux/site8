import type { Meta, StoryObj } from "@storybook/react";
import TextArea from "./TextArea";

const meta = {
	args: { label: "Note", rows: 4 },
	argTypes: {
		variant: { control: "select", options: ["outlined", "filled"] },
	},
	component: TextArea,
	title: "@common/input/TextArea",
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outlined: Story = {
	args: { defaultValue: "A research note", variant: "outlined" },
};

export const Filled: Story = {
	args: { defaultValue: "A research note", variant: "filled" },
};
