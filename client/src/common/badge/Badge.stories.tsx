import Button from "@common/button/Button";
import { HomeIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import styled from "styled-components";
import Badge from "./Badge";

const Stack = styled.div`
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 24px;
`;

const Icon = styled.span`
	position: relative;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 24px;
	height: 24px;
`;

const PositionedBadge = styled(Badge)`
	position: absolute;
	inset-block-start: -2px;
	inset-inline-start: 18px;
`;

const meta = {
	args: { variant: "small" },
	component: Badge,
	parameters: {
		docs: {
			description: {
				component:
					"Small notification dots and large count or status badges use Material 3 error colors. Numeric counts above 999 display as 999+; text longer than four characters is truncated. The accessible name retains the full value unless overridden. The swatch variant preserves RootsMagic color indicators.",
			},
		},
	},
	title: "@common/Badge",
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Small: Story = {};

export const Large: Story = {
	args: { "aria-label": "9 unread messages", children: 9, variant: "large" },
};

export const CountsAndStatus: Story = {
	render: () => (
		<Stack>
			<Badge variant="large">{0}</Badge>
			<Badge variant="large">{9}</Badge>
			<Badge variant="large">{99}</Badge>
			<Badge variant="large">{999}</Badge>
			<Badge aria-label="1200 notifications" variant="large">
				{1200}
			</Badge>
			<Badge variant="large">New</Badge>
			<Badge variant="large">Updates</Badge>
		</Stack>
	),
};

export const OnNavigation: Story = {
	render: () => (
		<Stack>
			<Button aria-label="Home, new notification" variant="text">
				<Icon>
					<HomeIcon isAriaHidden={true} isFocusable={false} />
					<PositionedBadge aria-hidden="true" />
				</Icon>
				Home
			</Button>
			<Button aria-label="Home, 12 unread updates" variant="text">
				<Icon>
					<HomeIcon isAriaHidden={true} isFocusable={false} />
					<PositionedBadge aria-hidden="true" variant="large">
						{12}
					</PositionedBadge>
				</Icon>
				Home
			</Button>
		</Stack>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<Button aria-label="Home, 12 unread updates" variant="text">
				<Icon>
					<HomeIcon isAriaHidden={true} isFocusable={false} />
					<PositionedBadge aria-hidden="true" variant="large">
						{12}
					</PositionedBadge>
				</Icon>
				Home
			</Button>
		</div>
	),
};

export const ColorSwatches: Story = {
	render: () => (
		<Stack>
			<Badge
				aria-label="Color 1"
				color="var(--rm-color-1)"
				size={11}
				variant="swatch"
			/>
			<Badge
				aria-label="Color 2"
				color="var(--rm-color-2)"
				size={11}
				variant="swatch"
			/>
			<Badge aria-label="No color" size={11} variant="swatch" />
		</Stack>
	),
};
