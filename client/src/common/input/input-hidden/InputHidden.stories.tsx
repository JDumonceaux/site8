import type { Meta, StoryObj } from "@storybook/react";
import InputHidden from "./InputHidden";

// InputHidden masks its value (type="password"); it is not type="hidden".
const meta = {
	args: { id: "hidden", label: "Password" },
	argTypes: {
		variant: { control: "select", options: ["outlined", "filled"] },
	},
	component: InputHidden,
	title: "@common/input/InputHidden",
} satisfies Meta<typeof InputHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Populated: Story = {
	args: { defaultValue: "example" },
};

export const Disabled: Story = {
	args: { defaultValue: "example", disabled: true },
};
