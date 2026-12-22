import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import ConfirmationDialog from "./ConfirmationDialog";
import { VARIANTS } from "./dialogVariants";

type ConfirmationDialogProps = ComponentProps<typeof ConfirmationDialog>;

const RenderStory = (args: ConfirmationDialogProps): JSX.Element => {
	const [, updateArgs] = useArgs<ConfirmationDialogProps>();
	return (
		<>
			<Button onClick={() => updateArgs({ isOpen: true })}>Open dialog</Button>
			<ConfirmationDialog
				{...args}
				onClose={() => {
					args.onClose();
					updateArgs({ isOpen: false });
				}}
			/>
		</>
	);
};

const meta = {
	args: {
		children: "Swap the spouse roles for this couple?",
		confirmingLabel: "Swapping…",
		confirmLabel: "Swap",
		isConfirming: false,
		isOpen: true,
		label: "Swap husband and wife",
		onClose: fn(),
		onConfirm: fn(),
	},
	argTypes: {
		children: { control: "text" },
		isConfirmDisabled: {
			control: "boolean",
			description: "Defaults to disabled while confirming.",
		},
		isLocked: {
			control: "boolean",
			description: "Prevents dismissal until the action finishes.",
		},
		variant: { control: "select", options: Object.keys(VARIANTS) },
	},
	component: ConfirmationDialog,
	render: RenderStory,
	title: "@common/ConfirmationDialog",
} satisfies Meta<typeof ConfirmationDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const DefaultConfirmLabel: Story = { args: { confirmLabel: undefined } };
export const Confirming: Story = { args: { isConfirming: true } };
export const ConfirmDisabled: Story = { args: { isConfirmDisabled: true } };
export const Locked: Story = { args: { isConfirming: true, isLocked: true } };
export const ErrorVariant: Story = {
	args: {
		children: "Delete this record? This cannot be undone.",
		confirmingLabel: "Deleting…",
		confirmLabel: "Delete",
		label: "Delete record",
		variant: "error",
	},
};
export const InfoVariant: Story = { args: { variant: "info" } };

export const ConfirmAndCancel: Story = {
	play: async ({ args, canvasElement }) => {
		const page = within(canvasElement.ownerDocument.body);
		await userEvent.click(await page.findByRole("button", { name: "Swap" }));
		await expect(args.onConfirm).toHaveBeenCalledOnce();
		await userEvent.click(page.getByRole("button", { name: "Cancel" }));
		await waitFor(async () =>
			expect(page.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	},
};
