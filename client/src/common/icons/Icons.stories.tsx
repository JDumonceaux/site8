import type { Meta, StoryObj } from "@storybook/react";
import styled from "styled-components";
import * as icons from "./index";

const Grid = styled.div`
	display: grid;
	grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
	gap: 24px 16px;
`;
const Item = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 8px;
	font-size: 0.75rem;
`;

// SortArrowIcon needs a direction, so it has its own story.
const { SortArrowIcon, ...standardIcons } = icons;

const meta = {
	parameters: { controls: { disable: true } },
	title: "@common/Icons",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

// Lists every export of the icons index, so new icons appear automatically.
export const Gallery: Story = {
	render: () => (
		<Grid>
			{Object.entries(standardIcons).map(([name, Icon]) => (
				<Item key={name}>
					<Icon />
					{name}
				</Item>
			))}
		</Grid>
	),
};

export const SortDirections: Story = {
	render: () => (
		<Grid>
			{(["asc", "desc"] as const).map((direction) => (
				<Item key={direction}>
					<SortArrowIcon direction={direction} />
					{direction}
				</Item>
			))}
		</Grid>
	),
};

export const FavoriteStates: Story = {
	render: () => (
		<Grid>
			<Item>
				<icons.FavoriteIcon />
				Not filled
			</Item>
			<Item>
				<icons.FavoriteIcon isFilled={true} />
				Filled
			</Item>
		</Grid>
	),
};
