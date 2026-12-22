import type { Meta, StoryObj } from "@storybook/react";
import InputNumber from "./InputNumber";

const meta = {
	args: { id: "number", label: "Birth year" },
	argTypes: {
		variant: { control: "select", options: ["outlined", "filled"] },
	},
	component: InputNumber,
	title: "@common/input/InputNumber",
} satisfies Meta<typeof InputNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Filled: Story = {
	args: { defaultValue: 1897, variant: "filled" },
};

export const Disabled: Story = {
	args: { defaultValue: 1897, disabled: true },
};

export const Invalid: Story = {
	args: { messages: { error: "Enter a year." } },
};
