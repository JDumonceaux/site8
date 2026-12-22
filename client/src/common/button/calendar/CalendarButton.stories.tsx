import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "storybook/test";
import CalendarButton from "./CalendarButton";

const meta = {
	args: { onClick: fn() },
	argTypes: {
		size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
		variant: {
			control: "select",
			options: ["standard", "filled", "tonal", "outlined"],
		},
	},
	component: CalendarButton,
	title: "@common/CalendarButton",
} satisfies Meta<typeof CalendarButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Tonal: Story = { args: { variant: "tonal" } };
export const Disabled: Story = { args: { disabled: true } };
