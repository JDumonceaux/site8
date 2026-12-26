import type { Meta, StoryObj } from "@storybook/react";
import { MemoryRouter } from "react-router-dom";
import styled from "styled-components";
import AppBar from "./AppBar";

const StoryContainer = styled.div`
	min-height: 280px;
	background: var(--md-sys-color-surface);
`;

const actions = (
	<button aria-label="More actions" type="button">
		More
	</button>
);

const meta = {
	args: {
		actions,
		title: "Roots",
		variant: "small",
	},
	argTypes: {
		actions: { control: false },
		avatar: { control: false },
		leading: { control: false },
		title: { control: "text" },
		variant: {
			control: "select",
			options: ["small", "center-aligned", "medium", "large"],
		},
	},
	component: AppBar,
	decorators: [
		(Story) => (
			<MemoryRouter>
				<Story />
			</MemoryRouter>
		),
	],
	parameters: {
		layout: "fullscreen",
	},
	title: "@common/AppBar",
} satisfies Meta<typeof AppBar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Small: Story = {};

export const CenterAligned: Story = {
	args: { variant: "center-aligned" },
};

export const Medium: Story = {
	args: { title: "Person details", variant: "medium" },
};

export const Large: Story = {
	args: { title: "People", variant: "large" },
};

export const WithAvatar: Story = {
	args: {
		avatar: (
			<div
				aria-label="User avatar"
				role="img"
				style={{
					background: "var(--md-sys-color-primary)",
					borderRadius: "50%",
					height: 32,
					width: 32,
				}}
			/>
		),
	},
};

export const CustomLeading: Story = {
	args: {
		leading: (
			<button aria-label="Back" type="button">
				Back
			</button>
		),
	},
};

export const StateGallery: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<StoryContainer>
			<AppBar title="Small" variant="small" />
			<AppBar title="Medium" variant="medium" />
			<AppBar title="Large" variant="large" />
		</StoryContainer>
	),
};
