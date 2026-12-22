import type { Meta, StoryObj } from "@storybook/react";
import Fallback from "./Fallback";

const meta = {
	argTypes: {
		numberOfLines: { control: { max: 20, min: 0, type: "number" } },
	},
	component: Fallback,
	title: "@common/Fallback",
} satisfies Meta<typeof Fallback>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const SingleLine: Story = { args: { numberOfLines: 1 } };
export const ManyLines: Story = { args: { numberOfLines: 12 } };
