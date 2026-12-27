import type { Meta, StoryObj } from "@storybook/react";
import { type ComponentProps, type JSX, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import styled from "styled-components";
import Switch from "./Switch";

const Stack = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-start;
	gap: 16px;
`;

const StateLabel = styled.span`
	font-size: var(--font-size-sm);
	color: var(--md-sys-color-on-surface-variant);
`;

const RenderStory = (args: ComponentProps<typeof Switch>): JSX.Element => {
	const [currentArgs, updateArgs] = useArgs<ComponentProps<typeof Switch>>();
	return (
		<Switch
			{...args}
			checked={currentArgs.checked}
			onCheckedChange={(isChecked) => {
				args.onCheckedChange?.(isChecked);
				updateArgs({ checked: isChecked });
			}}
		/>
	);
};

const meta = {
	args: {
		checked: false,
		id: "dark-mode",
		label: "Dark mode",
		onCheckedChange: fn(),
	},
	argTypes: {
		"aria-describedby": {
			control: "text",
			description: "IDs of external descriptions.",
		},
		"aria-label": {
			control: "text",
			description: "Accessible name when no visible label is used.",
		},
		checked: {
			control: "boolean",
			description: "Controlled checked state.",
		},
		defaultChecked: {
			control: false,
			description: "Initial state for uncontrolled usage.",
		},
		disabled: {
			control: "boolean",
			description: "Prevents interaction and skips keyboard focus.",
		},
		id: {
			control: "text",
			description: "Stable ID shared by the label and switch.",
		},
		label: {
			control: "text",
			description: "Visible, clickable label.",
		},
		name: {
			control: "text",
			description: "Native form field name.",
		},
		onCheckedChange: {
			control: false,
			description: "Called with the next checked state.",
		},
		ref: { control: false },
		required: {
			control: "boolean",
			description: "Native required form validation.",
		},
		value: {
			control: "text",
			description: "Native form value submitted when checked.",
		},
	},
	component: Switch,
	parameters: {
		controls: {
			expanded: true,
			include: [
				"checked",
				"disabled",
				"id",
				"label",
				"name",
				"value",
				"required",
				"aria-label",
				"aria-describedby",
			],
		},
	},
	render: RenderStory,
	title: "@common/Switch",
} satisfies Meta<typeof Switch>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Checked: Story = {
	args: { checked: true },
};

export const Disabled: Story = {
	args: { disabled: true },
};

export const DisabledChecked: Story = {
	args: { checked: true, disabled: true },
};

export const Uncontrolled: Story = {
	args: { defaultChecked: true },
	parameters: { controls: { exclude: ["checked"] } },
	render: (args) => <Switch {...args} checked={undefined} />,
};

export const LongLabel: Story = {
	args: {
		label:
			"Include related people and all associated genealogical events in the generated report",
	},
	decorators: [
		(Story) => (
			<div style={{ width: 260 }}>
				<Story />
			</div>
		),
	],
};

export const RightToLeft: Story = {
	args: { label: "الوضع الليلي" },
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};

export const AccessibleNameOnly: Story = {
	args: { "aria-label": "Enable dark mode", label: "" },
	parameters: { controls: { exclude: ["label"] } },
};

export const StateMatrix: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Stack>
			<StateLabel>Unchecked</StateLabel>
			<Switch checked={false} id="matrix-unchecked" label="Notifications" />
			<StateLabel>Checked</StateLabel>
			<Switch checked={true} id="matrix-checked" label="Notifications" />
			<StateLabel>Disabled unchecked</StateLabel>
			<Switch
				checked={false}
				disabled={true}
				id="matrix-disabled-unchecked"
				label="Notifications"
			/>
			<StateLabel>Disabled checked</StateLabel>
			<Switch
				checked={true}
				disabled={true}
				id="matrix-disabled-checked"
				label="Notifications"
			/>
		</Stack>
	),
};

const RenderKeyboardInteraction = (): JSX.Element => {
	const [checked, setChecked] = useState(false);
	return (
		<Switch
			checked={checked}
			id="keyboard-switch"
			label="Enable notifications"
			onCheckedChange={setChecked}
		/>
	);
};

export const KeyboardInteraction: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const control = canvas.getByRole("switch", {
			name: "Enable notifications",
		});
		await userEvent.tab();
		await expect(control).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(control).toHaveAttribute("aria-checked", "true");
	},
	render: RenderKeyboardInteraction,
};
