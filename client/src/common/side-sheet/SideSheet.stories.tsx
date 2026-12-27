import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import SideSheet, { SideSheetActions, SideSheetBody } from "./SideSheet";
import { SideSheetHeader, SideSheetTitle } from "./sideSheetHeader";

const meta = {
	parameters: { layout: "fullscreen" },
	title: "@common/SideSheet",
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const ModalExample = ({
	dir,
}: {
	readonly dir?: "ltr" | "rtl";
}): React.JSX.Element => {
	const [open, setOpen] = useState(false);
	return (
		<div style={{ padding: 24 }}>
			<Button onClick={() => setOpen(true)}>Open filters</Button>
			<SideSheet
				dir={dir}
				isOpen={open}
				onApply={() => setOpen(false)}
				onClose={() => setOpen(false)}
				title="Filters"
			>
				<div>
					Choose filters while the rest of the page is temporarily unavailable.
				</div>
			</SideSheet>
		</div>
	);
};

export const Modal: Story = { render: () => <ModalExample /> };

export const Standard: Story = {
	render: () => (
		<div style={{ display: "flex", minHeight: 420 }}>
			<div style={{ flex: 1, padding: 24 }}>
				Main content remains interactive.
			</div>
			<div style={{ flex: "0 1 400px" }}>
				<SideSheet aria-label="Person details" variant="standard">
					<SideSheetHeader>
						<SideSheetTitle>Person details</SideSheetTitle>
					</SideSheetHeader>
					<SideSheetBody>
						Secondary information appears beside the main content.
					</SideSheetBody>
					<SideSheetActions>
						<Button>Save</Button>
					</SideSheetActions>
				</SideSheet>
			</div>
		</div>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<ModalExample dir="rtl" />
		</div>
	),
};
