import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import styled from "styled-components";
import PopoverPanel from "./PopoverPanel";

const StorySurface = styled.div`
	display: flex;
	min-height: 280px;
	align-items: flex-start;
	justify-content: flex-start;
`;

const MenuExample = ({
	disabled = false,
}: {
	readonly disabled?: boolean;
}): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<PopoverPanel
			isOpen={isOpen}
			label="Record actions"
			onClose={() => setIsOpen(false)}
			renderTrigger={(triggerProps) => (
				<Button
					onClick={() => setIsOpen((previous) => !previous)}
					variant="outlined"
					{...triggerProps}
				>
					Actions
				</Button>
			)}
		>
			<button role="menuitem" type="button">
				Edit record
			</button>
			<button role="menuitem" type="button">
				Duplicate record
			</button>
			<button role="menuitem" type="button">
				Find A Grave Import
			</button>
			<button
				aria-disabled={disabled}
				disabled={disabled}
				role="menuitem"
				type="button"
			>
				Delete record
			</button>
		</PopoverPanel>
	);
};

const meta = {
	args: {
		children: (
			<>
				<button role="menuitem" type="button">
					Edit record
				</button>
				<button role="menuitem" type="button">
					Delete record
				</button>
			</>
		),
		isOpen: false,
		label: "Record actions",
		onClose: fn(),
		renderTrigger: (triggerProps) => (
			<Button variant="outlined" {...triggerProps}>
				Actions
			</Button>
		),
	},
	component: PopoverPanel,
	parameters: {
		controls: { disable: true },
		layout: "fullscreen",
	},
	title: "@common/PopoverPanel",
} satisfies Meta<typeof PopoverPanel>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await expect(
			within(canvasElement.ownerDocument.body).getByRole("menu", {
				name: "Record actions",
			}),
		).toBeInTheDocument();
	},
	render: () => (
		<StorySurface>
			<MenuExample />
		</StorySurface>
	),
};

export const OpenWithDisabledItem: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByRole("button", { name: "Actions" }));
		await expect(
			within(canvasElement.ownerDocument.body).getByRole("menuitem", {
				name: "Delete record",
			}),
		).toBeDisabled();
	},
	render: () => (
		<StorySurface>
			<MenuExample disabled={true} />
		</StorySurface>
	),
};

export const KeyboardNavigation: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Actions" });
		await userEvent.click(trigger);
		await userEvent.keyboard("{ArrowDown}");
		const body = within(canvasElement.ownerDocument.body);
		await expect(
			body.getByRole("menuitem", { name: "Duplicate record" }),
		).toHaveFocus();
		await userEvent.keyboard("{Escape}");
		await expect(trigger).toHaveFocus();
	},
	render: () => (
		<StorySurface>
			<MenuExample />
		</StorySurface>
	),
};

export const RightToLeft: Story = {
	render: () => (
		<div dir="rtl">
			<StorySurface>
				<MenuExample />
			</StorySurface>
		</div>
	),
};
