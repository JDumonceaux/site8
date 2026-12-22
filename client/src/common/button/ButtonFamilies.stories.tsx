import { AddIcon, SaveIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { fn } from "storybook/test";
import styled from "styled-components";
import Button from "./Button";
import ButtonGroup from "./ButtonGroup";
import FabMenu from "./FabMenu";
import FloatingActionButton from "./FloatingActionButton";
import SplitButton from "./SplitButton";

const Row = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 20px;
`;

const menuItems = [
	{ label: "Create person", onSelect: fn(), value: "person" },
	{ label: "Create place", onSelect: fn(), value: "place" },
	{ disabled: true, label: "Import", onSelect: fn(), value: "import" },
];

const meta = {
	parameters: { controls: { disable: true } },
	title: "@common/Button families",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Split: Story = {
	render: () => (
		<Row>
			{(["elevated", "filled", "tonal", "outlined"] as const).map((variant) => (
				<SplitButton
					items={menuItems}
					key={variant}
					menuLabel={`${variant} options`}
					onClick={fn()}
					variant={variant}
				>
					{variant}
				</SplitButton>
			))}
		</Row>
	),
};

export const StandardGroup: Story = {
	render: () => (
		<ButtonGroup aria-label="Actions">
			<Button variant="tonal">Back</Button>
			<Button>Save</Button>
			<Button variant="outlined">Next</Button>
		</ButtonGroup>
	),
};

const ConnectedExample = (): React.JSX.Element => {
	const [selection, setSelection] = useState("List");
	return (
		<ButtonGroup aria-label="View" variant="connected">
			{["List", "Map", "Timeline"].map((item) => (
				<Button
					aria-pressed={selection === item}
					key={item}
					onClick={() => setSelection(item)}
					variant="tonal"
				>
					{item}
				</Button>
			))}
		</ButtonGroup>
	);
};

export const ConnectedGroup: Story = { render: () => <ConnectedExample /> };

export const FloatingActionButtons: Story = {
	render: () => (
		<Row>
			<FloatingActionButton aria-label="Add compact" size="compact">
				<AddIcon isAriaHidden={true} />
			</FloatingActionButton>
			<FloatingActionButton aria-label="Add">
				<AddIcon isAriaHidden={true} />
			</FloatingActionButton>
			<FloatingActionButton
				aria-label="Add medium"
				color="secondary-container"
				size="medium"
			>
				<AddIcon isAriaHidden={true} />
			</FloatingActionButton>
			<FloatingActionButton
				aria-label="Add large"
				color="tertiary-container"
				size="large"
			>
				<AddIcon isAriaHidden={true} />
			</FloatingActionButton>
		</Row>
	),
};

export const ExtendedFab: Story = {
	render: () => (
		<Row>
			<FloatingActionButton extended={true}>
				<AddIcon isAriaHidden={true} />
				Create
			</FloatingActionButton>
			<FloatingActionButton
				color="secondary-container"
				extended={true}
				shape="round"
				size="medium"
			>
				<SaveIcon isAriaHidden={true} />
				Save
			</FloatingActionButton>
			<FloatingActionButton
				color="tertiary-container"
				extended={true}
				size="large"
			>
				<AddIcon isAriaHidden={true} />
				Create
			</FloatingActionButton>
		</Row>
	),
};

export const FabColors: Story = {
	render: () => (
		<Row>
			{(
				[
					"primary-container",
					"secondary-container",
					"tertiary-container",
					"primary",
					"secondary",
					"tertiary",
					"surface",
				] as const
			).map((color) => (
				<FloatingActionButton
					aria-label={`${color} add`}
					color={color}
					key={color}
				>
					<AddIcon isAriaHidden={true} />
				</FloatingActionButton>
			))}
		</Row>
	),
};

export const FloatingActionMenu: Story = {
	render: () => (
		<div style={{ paddingBlockStart: 200 }}>
			<FabMenu
				icon={<AddIcon isAriaHidden={true} />}
				items={menuItems}
				label="Create"
			/>
		</div>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<Row>
				<SplitButton items={menuItems} menuLabel="Create options">
					Create
				</SplitButton>
				<ConnectedExample />
			</Row>
		</div>
	),
};
