import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { type ComponentProps, type JSX, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import InputCheckbox from "./InputCheckbox";
import {
	RenderParentAndChildren,
	RenderStateMatrix,
} from "./InputCheckboxDemos";

const RenderStory = (
	args: ComponentProps<typeof InputCheckbox>,
): JSX.Element => {
	const [currentArgs, updateArgs] =
		useArgs<ComponentProps<typeof InputCheckbox>>();
	return (
		<InputCheckbox
			{...args}
			checked={currentArgs.checked}
			indeterminate={currentArgs.indeterminate}
			onChange={(lineId, fieldName, event) => {
				args.onChange(lineId, fieldName, event);
				updateArgs({ checked: event.target.checked, indeterminate: false });
			}}
		/>
	);
};

const meta = {
	args: {
		checked: false,
		fieldName: "include",
		label: "Include this record",
		lineId: "record-1",
		onChange: fn(),
	},
	argTypes: {
		"aria-describedby": {
			control: "text",
			description: "External description IDs are preserved.",
		},
		"aria-label": {
			control: "text",
			description: "Required accessible name when label is empty.",
		},
		checked: { control: "boolean", description: "Controlled selected state." },
		compact: {
			control: "boolean",
			description: "Hides supporting text, not the 48px target.",
		},
		defaultChecked: {
			control: false,
			description: "Initial value for uncontrolled usage; see Uncontrolled.",
		},
		disabled: {
			control: "boolean",
			description: "Prevents interaction and skips keyboard focus.",
		},
		errors: {
			control: "object",
			description: "Validation errors; the first message takes precedence.",
		},
		fieldName: {
			control: "text",
			description: "Native form name and callback field identifier.",
		},
		id: {
			control: "text",
			description: "Optional stable ID; generated when omitted.",
		},
		indeterminate: {
			control: "boolean",
			description: "Mixed state. Activation selects it.",
		},
		inputRef: { control: false },
		isError: {
			control: "boolean",
			description: "Explicit visual and accessible invalid state.",
		},
		isRequired: {
			control: "boolean",
			description: "Application alias for required.",
		},
		label: { control: "text", description: "Visible, clickable label." },
		labelAlign: { control: "select", options: ["left", "right"] },
		labelPlacement: { control: "select", options: ["right", "left"] },
		labelWidth: {
			control: { min: 0, type: "number" },
			description: "Left label width in pixels.",
		},
		lineId: {
			control: "text",
			description: "Row identifier passed to onChange.",
		},
		messages: {
			control: "object",
			description: "Error, warning, or informational supporting text.",
		},
		onChange: {
			control: false,
			description:
				"(lineId, fieldName, native event); inspect the callback example.",
		},
		required: {
			control: "boolean",
			description: "Native required validation and visible marker.",
		},
		type: { control: false },
		value: {
			control: "text",
			description: "Value included in native form data when selected.",
		},
	},
	component: InputCheckbox,
	parameters: {
		controls: {
			expanded: true,
			include: [
				"checked",
				"indeterminate",
				"disabled",
				"label",
				"labelPlacement",
				"labelAlign",
				"labelWidth",
				"required",
				"isRequired",
				"isError",
				"messages",
				"errors",
				"compact",
				"fieldName",
				"lineId",
				"id",
				"value",
				"aria-label",
				"aria-describedby",
				"onChange",
				"defaultChecked",
			],
			sort: "requiredFirst",
		},
	},
	render: RenderStory,
	title: "@common/input/InputCheckbox",
} satisfies Meta<typeof InputCheckbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Indeterminate: Story = { args: { indeterminate: true } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledChecked: Story = {
	args: { checked: true, disabled: true },
};
export const DisabledIndeterminate: Story = {
	args: { disabled: true, indeterminate: true },
};
export const Invalid: Story = {
	args: { messages: { error: "Select this record to continue." } },
};
export const ErrorChecked: Story = {
	args: {
		checked: true,
		messages: { error: "This record cannot be included." },
	},
};
export const ErrorIndeterminate: Story = {
	args: {
		indeterminate: true,
		messages: { error: "Review the selected records." },
	},
};
export const Required: Story = { args: { required: true } };
export const SupportingText: Story = {
	args: { messages: { info: "Includes this person in the generated report." } },
};
export const LeftLabel: Story = {
	args: { labelAlign: "right", labelPlacement: "left", labelWidth: 160 },
};
export const LongLabel: Story = {
	args: {
		label:
			"Include this record and its related genealogical events in the generated report",
	},
	decorators: [
		(Story) => (
			<div style={{ width: 260 }}>
				<Story />
			</div>
		),
	],
};
export const IconOnly: Story = {
	args: { "aria-label": "Include record", label: "" },
};
export const RightToLeft: Story = {
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};

export const ParentAndChildren: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const parent = canvas.getByRole("checkbox", {
			name: "Include all records",
		});
		await expect(parent).toBePartiallyChecked();
		await userEvent.click(parent);
		await Promise.all(
			canvas
				.getAllByRole("checkbox")
				.map(async (checkbox) => expect(checkbox).toBeChecked()),
		);
		await userEvent.click(canvas.getByRole("checkbox", { name: "record-2" }));
		await expect(parent).toBePartiallyChecked();
		await userEvent.click(parent);
		await userEvent.click(parent);
		await Promise.all(
			canvas
				.getAllByRole("checkbox")
				.map(async (checkbox) => expect(checkbox).not.toBeChecked()),
		);
	},
	render: RenderParentAndChildren,
};

export const Warning: Story = {
	args: { messages: { warning: "Check that this is the correct record." } },
};
export const ValidationErrors: Story = {
	args: {
		errors: [{ message: "Resolve this validation error before continuing." }],
		messages: { info: "This message is replaced by the error." },
	},
};
export const ExplicitError: Story = { args: { isError: true } };
export const DisabledError: Story = {
	args: {
		checked: true,
		disabled: true,
		messages: { error: "This record is unavailable." },
	},
};
export const Compact: Story = {
	args: { compact: true, messages: { info: "Hidden supporting text." } },
};
export const RequiredAlias: Story = { args: { isRequired: true } };
export const LeftLabelNaturalWidth: Story = {
	args: { labelPlacement: "left" },
};
export const ExternalDescription: Story = {
	args: { "aria-describedby": "checkbox-help" },
	decorators: [
		(Story) => (
			<div>
				<Story />
				<div id="checkbox-help">
					Only the selected record is included; relatives are unchanged.
				</div>
			</div>
		),
	],
};

const RenderUncontrolled = (
	args: ComponentProps<typeof InputCheckbox>,
): JSX.Element => {
	const [lastChange, setLastChange] = useState(
		"Initially selected using defaultChecked.",
	);
	return (
		<div>
			<InputCheckbox
				{...args}
				checked={undefined}
				defaultChecked={true}
				indeterminate={false}
				onChange={(lineId, fieldName, event) => {
					args.onChange(lineId, fieldName, event);
					setLastChange(`Native checked value: ${event.target.checked}`);
				}}
			/>
			<div role="status">{lastChange}</div>
		</div>
	);
};

export const Uncontrolled: Story = {
	parameters: { controls: { exclude: ["checked", "indeterminate"] } },
	render: RenderUncontrolled,
};

const RenderCallbackPayload = (
	args: ComponentProps<typeof InputCheckbox>,
): JSX.Element => {
	const [checked, setChecked] = useState(false);
	const [payload, setPayload] = useState(
		"Toggle the checkbox to inspect the callback.",
	);
	return (
		<div>
			<InputCheckbox
				{...args}
				checked={checked}
				onChange={(lineId, fieldName, event) => {
					args.onChange(lineId, fieldName, event);
					setChecked(event.target.checked);
					setPayload(
						JSON.stringify(
							{
								checked: event.target.checked,
								fieldName,
								lineId,
								value: event.target.value,
							},
							null,
							2,
						),
					);
				}}
			/>
			<pre aria-live="polite">{payload}</pre>
		</div>
	);
};

export const CallbackPayload: Story = {
	parameters: { controls: { exclude: ["checked", "indeterminate"] } },
	render: RenderCallbackPayload,
};

const RenderNativeRequiredForm = (): JSX.Element => {
	const [checked, setChecked] = useState(false);
	const [error, setError] = useState("");
	const [status, setStatus] = useState(
		"Select the required checkbox, then submit.",
	);
	return (
		<form
			onSubmit={(event) => {
				event.preventDefault();
				setStatus(
					`Saved selection: ${JSON.stringify([...new FormData(event.currentTarget)])}`,
				);
			}}
		>
			<InputCheckbox
				checked={checked}
				fieldName="include"
				label="Include this record"
				lineId="record-1"
				messages={error ? { error } : undefined}
				onChange={(_lineId, _fieldName, event) => {
					setChecked(event.target.checked);
					setError("");
					setStatus("Selection changed; submit to inspect form data.");
				}}
				onInvalid={() =>
					setError("Select the required checkbox before submitting.")
				}
				required={true}
				value="record-1"
			/>
			<Button type="submit" variant="primary">
				Submit selection
			</Button>
			<div role="status">{status}</div>
		</form>
	);
};

export const NativeRequiredForm: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Submit selection" }),
		);
		await expect(canvas.getByRole("alert")).toHaveTextContent(
			"Select the required checkbox before submitting.",
		);
		await userEvent.click(canvas.getByRole("checkbox"));
		await userEvent.click(
			canvas.getByRole("button", { name: "Submit selection" }),
		);
		await expect(canvas.getByRole("status")).toHaveTextContent(
			'Saved selection: [["include","record-1"]]',
		);
	},
	render: RenderNativeRequiredForm,
};

const RenderKeyboardInteraction = (): JSX.Element => {
	const [checked, setChecked] = useState(false);
	return (
		<div>
			<div>
				Focus the start button, then press Tab. The disabled checkbox is
				skipped. Space toggles selection.
			</div>
			<Button type="button" variant="secondary">
				Start keyboard demo
			</Button>
			<InputCheckbox
				disabled={true}
				fieldName="disabled"
				label="Disabled record"
				lineId="disabled"
				onChange={fn()}
			/>
			<InputCheckbox
				checked={checked}
				fieldName="include"
				label="Keyboard record"
				lineId="record-1"
				onChange={(_lineId, _fieldName, event) =>
					setChecked(event.target.checked)
				}
			/>
			<div role="status">{checked ? "Selected" : "Not selected"}</div>
		</div>
	);
};

export const KeyboardInteraction: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Start keyboard demo" }),
		);
		await userEvent.tab();
		const checkbox = canvas.getByRole("checkbox", { name: "Keyboard record" });
		await expect(checkbox).toHaveFocus();
		await userEvent.keyboard(" ");
		await expect(checkbox).toBeChecked();
		await userEvent.keyboard(" ");
		await expect(checkbox).not.toBeChecked();
	},
	render: RenderKeyboardInteraction,
};

export const StateMatrix: Story = {
	parameters: { controls: { disable: true } },
	render: RenderStateMatrix,
};
