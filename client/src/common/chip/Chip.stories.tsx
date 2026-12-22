import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { fn } from "storybook/test";
import { ChipSet, InputChip } from "./Chip";

const meta = {
	args: { label: "Photos", onSelectedChange: fn(), selected: false },
	component: InputChip,
	title: "@common/Chips",
} satisfies Meta<typeof InputChip>;
export default meta;
type Story = StoryObj<typeof meta>;

const InputExamples = (): React.JSX.Element => {
	const [selected, setSelected] = useState(false);
	const [visible, setVisible] = useState(true);
	return (
		<ChipSet aria-label="Selected inputs">
			{visible ? (
				<InputChip label="Census record" onRemove={() => setVisible(false)} />
			) : null}
			<InputChip
				avatar={
					<span
						style={{
							alignItems: "center",
							background: "var(--md-sys-color-secondary-container)",
							display: "flex",
							fontSize: 11,
							height: "100%",
							justifyContent: "center",
							width: "100%",
						}}
					>
						JS
					</span>
				}
				label="Jane Smith"
				onRemove={fn()}
				onSelectedChange={setSelected}
				selected={selected}
			/>
			<InputChip disabled={true} label="Unavailable" onRemove={fn()} />
		</ChipSet>
	);
};

export const InputAndPeople: Story = { render: () => <InputExamples /> };

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<InputExamples />
		</div>
	),
};
