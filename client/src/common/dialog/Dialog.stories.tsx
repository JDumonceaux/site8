import Button from "@common/button/Button";
import { ChevronLeftIcon, ChevronRightIcon } from "@common/icons";
import InputCheckbox from "@common/input/input-checkbox/InputCheckbox";
import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import styled from "styled-components";
import Dialog, { type DialogProps as DialogProperties } from "./Dialog";
import { SIZES, VARIANTS } from "./dialogVariants";

// A simple trigger button for stories
const OpenButton = styled.button`
  padding: 0.5rem 1rem;
  margin-bottom: 1rem;
`;

const StoryContainer = styled.div`
  margin-bottom: 2rem;
`;

const ContentStack = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 1rem;
`;

const RenderStory = (args: DialogProperties): JSX.Element => {
	const [currentArgs, updateArgs] = useArgs<DialogProperties>();
	return (
		<>
			<Button onClick={() => updateArgs({ isOpen: true })}>Open dialog</Button>
			<Dialog
				{...args}
				isOpen={currentArgs.isOpen}
				onOpenChange={(open) => {
					args.onOpenChange(open);
					updateArgs({ isOpen: open });
				}}
			/>
		</>
	);
};

const meta: Meta<DialogProperties> = {
	args: {
		children: (
			<div>
				This is the main content of the dialog. You can put any React nodes
				here.
			</div>
		),
		isOpen: false,
		label: "Dialog Title",
		onOpenChange: fn(),
		size: "md",
		variant: "default",
	},
	argTypes: {
		isOpen: {
			control: "boolean",
			description:
				"Controlled open state. Escape, the scrim, and close request a change.",
		},
		onOpenChange: { control: false },
		size: {
			control: "select",
			description: "Max-width size of the dialog",
			options: Object.keys(SIZES),
		},
		variant: {
			control: "select",
			description: "Optional status icon",
			options: Object.keys(VARIANTS),
		},
	},
	component: Dialog,
	parameters: {
		docs: {
			description: {
				component:
					"A controlled, accessible dialog powered by Radix UI. Use `isOpen` + `onOpenChange` to manage visibility.",
			},
		},
	},
	render: RenderStory,
	title: "@common/Dialog",
};
export default meta;

type Story = StoryObj<DialogProperties>;

export const Default: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Open dialog" });
		await userEvent.click(trigger);
		const dialog = await within(canvasElement.ownerDocument.body).findByRole(
			"dialog",
			{ name: "Dialog Title" },
		);
		await expect(dialog).toHaveAttribute("aria-modal", "true");
		await userEvent.keyboard("{Escape}");
		await waitFor(async () => expect(trigger).toHaveFocus());
	},
};

/**
 * Variant gallery: renders one dialog per variant.
 */
const VariantsComponent = ({ args }: { args: DialogProperties }) => {
	const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
	const toggle = (v: string) => {
		setOpenMap((previous) => ({ ...previous, [v]: !previous[v] }));
	};
	return (
		<>
			{Object.keys(VARIANTS).map((v) => (
				<StoryContainer key={v}>
					<OpenButton
						onClick={() => {
							toggle(v);
						}}
					>
						Open {v}
					</OpenButton>
					<Dialog
						{...args}
						isOpen={!!openMap[v]}
						label={`Variant: ${v}`}
						onOpenChange={(o) => {
							setOpenMap((previous) => ({ ...previous, [v]: o }));
						}}
						variant={v as keyof typeof VARIANTS}
					/>
				</StoryContainer>
			))}
		</>
	);
};

export const Variants: Story = {
	name: "All Variants",
	render: (dialogProps: DialogProperties) => (
		<VariantsComponent args={dialogProps} />
	),
};

/**
 * Size gallery: renders one dialog per size.
 */
const SizesComponent = ({ args }: { args: DialogProperties }) => {
	const [openMap, setOpenMap] = useState<Record<string, boolean>>({});
	const toggle = (s: string) => {
		setOpenMap((previous) => ({ ...previous, [s]: !previous[s] }));
	};
	return (
		<>
			{Object.keys(SIZES).map((s) => (
				<StoryContainer key={s}>
					<OpenButton
						onClick={() => {
							toggle(s);
						}}
					>
						Open {s}
					</OpenButton>
					<Dialog
						{...args}
						isOpen={!!openMap[s]}
						label={`Size: ${s}`}
						onOpenChange={(o) => {
							setOpenMap((previous) => ({ ...previous, [s]: o }));
						}}
						size={s as keyof typeof SIZES}
					/>
				</StoryContainer>
			))}
		</>
	);
};

export const Sizes: Story = {
	name: "All Sizes",
	render: (dialogProps: DialogProperties) => (
		<SizesComponent args={dialogProps} />
	),
};

export const Information: Story = {
	args: {
		children: "This record has linked citations and family relationships.",
		label: "Record information",
		size: "sm",
		variant: "info",
	},
};

export const Warning: Story = {
	args: {
		children: "Review this action before continuing.",
		label: "Confirm changes",
		size: "sm",
		variant: "warning",
	},
};

export const ErrorDialog: Story = {
	args: {
		children: "The record could not be saved. Check the fields and try again.",
		label: "Unable to save",
		size: "sm",
		variant: "error",
	},
};

export const Success: Story = {
	args: {
		children: "The record was saved successfully.",
		label: "Changes saved",
		size: "sm",
		variant: "success",
	},
};

export const LongTitle: Story = {
	args: {
		children:
			"Use a narrow viewport to inspect title wrapping and the close action.",
		label: "Review the relationships and sources associated with this record",
		size: "sm",
	},
};

export const LongContent: Story = {
	args: {
		children: (
			<ContentStack>
				{Array.from(
					{ length: 20 },
					(_, index) => `Research note ${index + 1}`,
				).map((note) => (
					<div key={note}>
						{note}: Review the associated sources and relationships before
						saving the record.
					</div>
				))}
			</ContentStack>
		),
		label: "Review research notes",
		size: "sm",
	},
	render: (args) => <ScrollableExample args={args} />,
};

const ScrollableExample = ({
	args,
}: {
	readonly args: DialogProperties;
}): JSX.Element => {
	const [open, setOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setOpen(true)}>Open long dialog</Button>
			<Dialog
				{...args}
				buttons={<Button onClick={() => setOpen(false)}>Done</Button>}
				isOpen={open}
				onOpenChange={setOpen}
			/>
		</>
	);
};

const FreeformFooterExample = ({
	args,
}: {
	readonly args: DialogProperties;
}): JSX.Element => {
	const [open, setOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setOpen(true)}>Open dialog</Button>
			<Dialog
				{...args}
				footer={<Button onClick={() => setOpen(false)}>Done</Button>}
				isOpen={open}
				label="Custom footer"
				onOpenChange={setOpen}
			/>
		</>
	);
};

export const FreeformFooter: Story = {
	render: (args) => <FreeformFooterExample args={args} />,
};

const StructuredFooterExample = ({
	args,
}: {
	readonly args: DialogProperties;
}): JSX.Element => {
	const [open, setOpen] = useState(false);
	const [confirmed, setConfirmed] = useState(false);
	const close = (): void => setOpen(false);

	return (
		<>
			<Button onClick={() => setOpen(true)}>Open confirmation</Button>
			<Dialog
				{...args}
				buttons={
					<>
						<Button onClick={close} variant="text">
							Cancel
						</Button>
						<Button disabled={!confirmed} onClick={close}>
							Confirm
						</Button>
					</>
				}
				extra={
					<InputCheckbox
						checked={confirmed}
						fieldName="reviewed"
						label="I have reviewed the changes"
						lineId="confirmation"
						onChange={(_lineId, _fieldName, event) =>
							setConfirmed(event.target.checked)
						}
					/>
				}
				footerMessage={
					confirmed ? undefined : "Review the changes before confirming."
				}
				isOpen={open}
				label="Confirm changes"
				leftMenu={
					<Button onClick={close} variant="text">
						Discard
					</Button>
				}
				onOpenChange={setOpen}
				size="sm"
				variant="warning"
			>
				Review these changes before applying them to this record.
			</Dialog>
		</>
	);
};

export const StructuredFooter: Story = {
	render: (args) => <StructuredFooterExample args={args} />,
};

const NestedDialogsExample = ({
	args,
}: {
	readonly args: DialogProperties;
}): JSX.Element => {
	const [outerOpen, setOuterOpen] = useState(false);
	const [innerOpen, setInnerOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setOuterOpen(true)}>Open parent dialog</Button>
			<Dialog
				{...args}
				buttons={<Button onClick={() => setOuterOpen(false)}>Done</Button>}
				isOpen={outerOpen}
				label="Edit record"
				onOpenChange={setOuterOpen}
			>
				<ContentStack>
					<div>Open a second dialog to choose a related item.</div>
					<Button onClick={() => setInnerOpen(true)} variant="outlined">
						Choose item
					</Button>
					<Dialog
						buttons={
							<Button onClick={() => setInnerOpen(false)}>Select</Button>
						}
						isOpen={innerOpen}
						label="Choose item"
						onOpenChange={setInnerOpen}
						size="sm"
					>
						Closing this dialog returns focus to Choose item.
					</Dialog>
				</ContentStack>
			</Dialog>
		</>
	);
};

export const NestedDialogs: Story = {
	render: (args) => <NestedDialogsExample args={args} />,
};

const HeaderActionsExample = ({
	args,
}: {
	readonly args: DialogProperties;
}): JSX.Element => {
	const [open, setOpen] = useState(false);
	const [record, setRecord] = useState(1);

	return (
		<>
			<Button onClick={() => setOpen(true)}>Open record</Button>
			<Dialog
				{...args}
				headerActions={
					<>
						<Button
							aria-label="Previous record"
							disabled={record === 1}
							onClick={() => setRecord((current) => current - 1)}
							size="xs"
							variant="text"
						>
							<ChevronLeftIcon isAriaHidden={true} />
						</Button>
						<Button
							aria-label="Next record"
							disabled={record === 3}
							onClick={() => setRecord((current) => current + 1)}
							size="xs"
							variant="text"
						>
							<ChevronRightIcon isAriaHidden={true} />
						</Button>
					</>
				}
				isOpen={open}
				label={`Record ${record} of 3`}
				onOpenChange={setOpen}
				size="sm"
			>
				Use the header actions to navigate between records.
			</Dialog>
		</>
	);
};

export const HeaderActions: Story = {
	render: (args) => <HeaderActionsExample args={args} />,
};
