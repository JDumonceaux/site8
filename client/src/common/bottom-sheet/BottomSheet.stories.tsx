import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import BottomSheet from "./BottomSheet";

const meta = {
	parameters: { layout: "fullscreen" },
	title: "@common/BottomSheet",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const DETAILS = [
	"Birth",
	"Baptism",
	"Residence",
	"Marriage",
	"Occupation",
	"Census",
	"Immigration",
	"Death",
	"Burial",
	"Sources",
	"Notes",
	"Research",
];

const Example = ({
	variant,
}: {
	readonly variant: "modal" | "standard";
}): React.JSX.Element => {
	const [open, setOpen] = useState(false);
	return (
		<div style={{ padding: 24 }}>
			<Button onClick={() => setOpen(true)}>Open details</Button>
			<BottomSheet
				isOpen={open}
				onClose={() => setOpen(false)}
				title="Record details"
				variant={variant}
			>
				<div>
					Drag the handle or select it to expand and collapse the sheet.
				</div>
				{DETAILS.map((detail) => (
					<div key={detail} style={{ padding: "12px 0" }}>
						{detail}
					</div>
				))}
			</BottomSheet>
		</div>
	);
};

export const Modal: Story = { render: () => <Example variant="modal" /> };
export const Standard: Story = { render: () => <Example variant="standard" /> };
