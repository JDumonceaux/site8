import type { Meta, StoryObj } from "@storybook/react";
import InputFile from "./InputFile";

const meta = {
	args: { id: "file", label: "Attachment" },
	argTypes: {
		variant: { control: "select", options: ["outlined", "filled"] },
	},
	component: InputFile,
	title: "@common/input/InputFile",
} satisfies Meta<typeof InputFile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Disabled: Story = {
	args: { disabled: true },
};
