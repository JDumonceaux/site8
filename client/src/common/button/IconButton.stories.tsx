import { AddIcon, FavoriteIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import styled from "styled-components";
import IconButton from "./icon-button/IconButton";

const Row = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 16px;
	padding: 8px;
`;

const meta = {
	args: {
		"aria-label": "Add",
		children: <AddIcon isAriaHidden={true} />,
	},
	argTypes: {
		shape: { control: "inline-radio", options: ["round", "square"] },
		size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
		variant: {
			control: "select",
			options: ["standard", "filled", "tonal", "outlined"],
		},
		width: { control: "select", options: ["narrow", "default", "wide"] },
	},
	component: IconButton,
	title: "@common/IconButton",
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = {};
export const Filled: Story = { args: { variant: "filled" } };
export const Tonal: Story = { args: { variant: "tonal" } };
export const Outlined: Story = { args: { variant: "outlined" } };
export const Disabled: Story = { args: { disabled: true, variant: "filled" } };

export const AllSizes: Story = {
	render: (args) => (
		<Row>
			{(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
				<IconButton
					key={size}
					{...args}
					aria-label={`${size} add`}
					size={size}
					variant="tonal"
				/>
			))}
		</Row>
	),
};

export const WidthsAndShapes: Story = {
	render: (args) => (
		<Row>
			{(["narrow", "default", "wide"] as const).map((width) => (
				<IconButton
					key={width}
					{...args}
					aria-label={`${width} add`}
					shape="square"
					variant="filled"
					width={width}
				/>
			))}
		</Row>
	),
};

const ToggleExample = (): React.JSX.Element => {
	const [selected, setSelected] = useState(false);
	return (
		<Row>
			{(["standard", "filled", "tonal", "outlined"] as const).map((variant) => (
				<IconButton
					aria-label={`${variant} favorite`}
					aria-pressed={selected}
					key={variant}
					onClick={() => setSelected((value) => !value)}
					variant={variant}
				>
					<FavoriteIcon isAriaHidden={true} isFilled={selected} />
				</IconButton>
			))}
		</Row>
	);
};

export const ToggleVariants: Story = { render: () => <ToggleExample /> };
