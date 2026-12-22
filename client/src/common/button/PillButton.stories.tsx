import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { fn } from "storybook/test";
import PillButton from "./PillButton";

const meta = {
	args: { children: "Notes", onClick: fn() },
	argTypes: { children: { control: "text" } },
	component: PillButton,
	title: "@common/PillButton",
} satisfies Meta<typeof PillButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Pressed: Story = { args: { isPressed: true } };
export const Disabled: Story = { args: { disabled: true } };

const SectionPicker = (): JSX.Element => {
	const [section, setSection] = useState("Notes");
	return (
		<div style={{ display: "flex", gap: 8 }}>
			{["Notes", "Citations", "Shared"].map((name) => (
				<PillButton
					isPressed={section === name}
					key={name}
					onClick={() => {
						setSection(name);
					}}
				>
					{name}
				</PillButton>
			))}
		</div>
	);
};
export const Group: Story = {
	parameters: { controls: { disable: true } },
	render: () => <SectionPicker />,
};
