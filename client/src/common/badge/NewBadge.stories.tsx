import type { Meta, StoryObj } from "@storybook/react";
import NewBadge from "./NewBadge";

const meta = {
	component: NewBadge,
	title: "@common/NewBadge",
} satisfies Meta<typeof NewBadge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const BesideText: Story = {
	render: () => (
		<div>
			Antrim, Ireland <NewBadge />
		</div>
	),
};
