import type { Meta, StoryObj } from "@storybook/react";
import type { JSX } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import styled from "styled-components";
import Tooltip from "./Tooltip";

const Stack = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 24px;
`;

const TriggerButton = styled.button`
	min-height: 40px;
	border: 1px solid var(--md-sys-color-outline);
	border-radius: var(--border-radius-pill);
	padding: 8px 16px;
	background: var(--md-sys-color-surface-container);
	color: var(--md-sys-color-on-surface);
	cursor: pointer;
`;

const meta = {
	args: {
		content: "Supporting text",
		trigger: <TriggerButton type="button">Open tooltip</TriggerButton>,
	},
	argTypes: {
		actions: {
			control: false,
			description: "Optional interactive action nodes.",
		},
		align: {
			control: "select",
			description: "Trigger edge the tooltip lines up with.",
			options: ["start", "center", "end"],
		},
		content: {
			control: "text",
			description: "Supporting text or rich content.",
		},
		delayDuration: {
			control: { min: 0, step: 50, type: "number" },
			description: "Milliseconds before opening.",
		},
		isHoverableContentDisabled: {
			control: "boolean",
			description: "Disables hoverable tooltip content.",
		},
		title: {
			control: "text",
			description: "Optional headline.",
		},
		tooltipProps: {
			control: false,
			description: "Radix Tooltip.Root props.",
		},
		trigger: {
			control: false,
			description: "Element or text that opens the tooltip.",
		},
		triggerColor: {
			control: "color",
			description: "Text/icon color for text-based triggers.",
		},
		triggerProps: {
			control: false,
			description: "Props passed to the Radix tooltip trigger.",
		},
	},
	component: Tooltip,
	parameters: {
		controls: {
			expanded: true,
			include: [
				"align",
				"content",
				"title",
				"delayDuration",
				"isHoverableContentDisabled",
				"triggerColor",
			],
		},
	},
	title: "@common/Tooltip",
} satisfies Meta<typeof Tooltip>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OpenByDefault: Story = {
	args: {
		tooltipProps: { defaultOpen: true },
	},
};

export const AlignedToStart: Story = {
	args: { align: "start", tooltipProps: { defaultOpen: true } },
};

export const WithTitle: Story = {
	args: {
		content: "Enter a value before continuing.",
		title: "Required field",
	},
};

export const RichContent: Story = {
	args: {
		actions: (
			<button onClick={fn()} type="button">
				Learn more
			</button>
		),
		content: "Coordinates and source citations are available for this place.",
		title: "Place details",
	},
	parameters: { controls: { exclude: ["actions"] } },
};

export const Delayed: Story = {
	args: {
		content: "This tooltip opens after 500 milliseconds.",
		delayDuration: 500,
	},
};

export const TextTrigger: Story = {
	args: {
		content: "This field is required.",
		trigger: "*",
		triggerColor: "var(--md-sys-color-error)",
	},
};

export const DisabledHoverableContent: Story = {
	args: {
		content: "Hovering over this content will not keep it open.",
		isHoverableContentDisabled: true,
	},
};

export const LongContent: Story = {
	args: {
		content:
			"This record contains geocoded location details that may need review before they are used in a report.",
		title: "Coordinates",
	},
	decorators: [
		(Story) => (
			<div style={{ width: 240 }}>
				<Story />
			</div>
		),
	],
};

export const RightToLeft: Story = {
	args: {
		content: "يمكنك مراجعة الإحداثيات قبل استخدامها.",
		title: "موقع المكان",
		trigger: <TriggerButton type="button">معلومات</TriggerButton>,
	},
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};

export const StateMatrix: Story = {
	parameters: { controls: { disable: true } },
	render: (): JSX.Element => (
		<Stack>
			<Tooltip
				content="Closed until triggered"
				trigger={<TriggerButton type="button">Closed</TriggerButton>}
			/>
			<Tooltip
				content="Opens immediately"
				title="Open state"
				tooltipProps={{ open: true }}
				trigger={<TriggerButton type="button">Open</TriggerButton>}
			/>
			<Tooltip
				content="This tooltip has been disabled for hover content"
				isHoverableContentDisabled={true}
				tooltipProps={{ open: true }}
				trigger={<TriggerButton type="button">Hover disabled</TriggerButton>}
			/>
		</Stack>
	),
};

export const KeyboardInteraction: Story = {
	args: {
		content: "Press Escape to dismiss.",
		title: "Keyboard help",
	},
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const trigger = canvas.getByRole("button", { name: "Open tooltip" });
		await userEvent.tab();
		await expect(trigger).toHaveFocus();
		await expect(
			within(canvasElement.ownerDocument.body).getByRole("tooltip"),
		).toHaveTextContent("Press Escape to dismiss.");
		await userEvent.keyboard("{Escape}");
		await expect(trigger).toHaveFocus();
	},
};
