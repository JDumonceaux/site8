import type { Meta, StoryObj } from "@storybook/react";
import InputImage from "./InputImage";

const meta = {
	args: {
		alt: "Submit search",
		height: 40,
		id: "image",
		src: "favicon.svg",
		width: 40,
	},
	component: InputImage,
	title: "@common/input/InputImage",
} satisfies Meta<typeof InputImage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
