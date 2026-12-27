import Button from "@common/button/Button";
import { CopyIcon, EditIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Menu, { type MenuEntry } from "./Menu";

const MenuExample = ({
	color = "standard",
}: {
	readonly color?: "standard" | "vibrant";
}) => {
	const [open, setOpen] = useState(false);
	const [compact, setCompact] = useState(false);
	const items: readonly MenuEntry[] = [
		{
			id: "edit",
			kind: "action",
			label: "Edit record",
			leading: <EditIcon />,
			onSelect: () => {},
		},
		{
			id: "copy",
			kind: "action",
			label: "Copy record",
			leading: <CopyIcon />,
			onSelect: () => {},
			trailing: "Ctrl+C",
		},
		{ id: "group", kind: "gap" },
		{
			id: "view",
			items: [
				{
					id: "compact",
					kind: "action",
					label: "Compact view",
					onSelect: () => setCompact(!compact),
					selected: compact,
				},
				{
					id: "more",
					items: [
						{
							id: "details",
							kind: "action",
							label: "Show details",
							onSelect: () => {},
						},
					],
					kind: "submenu",
					label: "More options",
				},
			],
			kind: "submenu",
			label: "View options",
		},
		{ id: "divider", kind: "divider" },
		{
			disabled: true,
			id: "delete",
			kind: "action",
			label: "Delete",
			onSelect: () => {},
		},
	];
	return (
		<Menu
			color={color}
			isOpen={open}
			items={items}
			label="Record actions"
			onClose={() => setOpen(false)}
			renderTrigger={(triggerProps) => (
				<Button
					onClick={() => setOpen(!open)}
					variant="outlined"
					{...triggerProps}
				>
					Actions
				</Button>
			)}
		/>
	);
};

const meta = {
	args: {
		isOpen: false,
		items: [],
		label: "Actions",
		onClose: () => {},
		renderTrigger: (triggerProps) => <Button {...triggerProps}>Actions</Button>,
	},
	component: Menu,
	title: "@common/Menu",
} satisfies Meta<typeof Menu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Standard: Story = { render: () => <MenuExample /> };
export const Vibrant: Story = { render: () => <MenuExample color="vibrant" /> };
export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<MenuExample />
		</div>
	),
};
