import type { Meta, StoryObj } from "@storybook/react";
import WithSideMenu from "./WithSideMenu";

const meta = {
	args: {
		children: <div style={{ height: 1200 }}>Page content</div>,
		menu: (
			<ul aria-label="Topics">
				<li>First topic</li>
				<li>Second topic with a longer name that wraps</li>
			</ul>
		),
	},
	component: WithSideMenu,
	title: "@common/WithSideMenu",
} satisfies Meta<typeof WithSideMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
