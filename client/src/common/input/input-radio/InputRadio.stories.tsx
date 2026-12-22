import Button from "@common/button/Button";
import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import styled from "styled-components";
import InputRadio, { type InputRadioProps } from "./InputRadio";

const Stack = styled.div`
	display: flex;
	flex-direction: column;
	gap: 16px;
`;
const Options = styled.div`
	display: flex;
	flex-direction: column;
`;

const RenderStory = (args: InputRadioProps): JSX.Element => {
	const [, updateArgs] = useArgs<InputRadioProps>();
	return (
		<InputRadio
			{...args}
			onChange={(event) => {
				updateArgs({ checked: event.currentTarget.checked });
				args.onChange?.(event);
			}}
		/>
	);
};

const meta = {
	args: {
		checked: false,
		label: "Choose this record",
		name: "record",
		onChange: fn(),
		value: "record-1",
	},
	argTypes: {
		"aria-describedby": {
			control: "text",
			description:
				"External description IDs; supporting-message IDs are appended.",
		},
		"aria-label": {
			control: "text",
			description: "Accessible name when no visible label is supplied.",
		},
		checked: {
			control: "boolean",
			description:
				"Controlled selected state; activating a selected radio cannot deselect it.",
		},
		compact: {
			control: "boolean",
			description: "Hide feedback without reducing the 48px target.",
		},
		defaultChecked: {
			control: false,
			description: "Initial selection for native uncontrolled usage.",
		},
		disabled: {
			control: "boolean",
			description:
				"Native disabled behavior; no state layer or keyboard focus.",
		},
		errors: {
			control: "object",
			description: "Shared validation errors; first error takes precedence.",
		},
		id: {
			control: "text",
			description: "Optional ID for external labels; generated when omitted.",
		},
		inputRef: { control: false },
		isError: {
			control: "boolean",
			description:
				"Explicit accessible invalid state. Radio colors remain standard Material.",
		},
		isRequired: {
			control: "boolean",
			description:
				"Application alias for required, including a visible marker.",
		},
		label: {
			control: "text",
			description: "Clickable, wrapping label; accepts text or a React node.",
		},
		messages: {
			control: "object",
			description:
				"Supporting info/warning/error text; errors set aria-invalid, not red radio colors.",
		},
		name: {
			control: "text",
			description:
				"Shared native group name. Use different names for independent groups.",
		},
		onChange: {
			control: false,
			description:
				"Native ChangeEvent<HTMLInputElement>; only fires when selection changes.",
		},
		required: {
			control: "boolean",
			description: "Requires a selection in the entire same-name native group.",
		},
		type: { control: false },
		value: {
			control: "text",
			description:
				"Native form value included only when this option is selected.",
		},
	},
	component: InputRadio,
	parameters: {
		controls: {
			expanded: true,
			include: [
				"checked",
				"label",
				"disabled",
				"name",
				"value",
				"required",
				"isRequired",
				"compact",
				"messages",
				"errors",
				"isError",
				"id",
				"aria-label",
				"aria-describedby",
			],
		},
	},
	render: RenderStory,
	title: "@common/input/InputRadio",
} satisfies Meta<typeof InputRadio>;
export default meta;
type Story = StoryObj<typeof meta>;
const SELF_CONTAINED = { controls: { disable: true } };

export const Default: Story = {};
export const Selected: Story = { args: { checked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const DisabledSelected: Story = {
	args: { checked: true, disabled: true },
};
export const Required: Story = { args: { required: true } };
export const ApplicationRequired: Story = { args: { isRequired: true } };
export const SupportingText: Story = {
	args: { messages: { info: "Choose the record to keep." } },
};
export const Warning: Story = {
	args: { messages: { warning: "Review the record before selecting." } },
};
export const ValidationError: Story = {
	args: { messages: { error: "Select an option before continuing." } },
};
export const ExplicitInvalid: Story = {
	args: {
		isError: true,
		messages: { info: "The group still needs a selection." },
	},
};
export const Compact: Story = {
	args: {
		compact: true,
		messages: { info: "This message is hidden; the target stays 48px." },
	},
};
export const NumericLabel: Story = { args: { label: 0 } };
export const LongLabel: Story = {
	args: {
		label:
			"Keep the original place record and repoint all associated events and child place details to this record.",
	},
};
export const RightToLeft: Story = {
	args: { label: "اختيار هذا السجل" },
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};
export const RichLabel: Story = {
	args: {
		label: (
			<span>
				<strong>With coordinates</strong>
				<br />
				<span>Show only records with latitude and longitude.</span>
			</span>
		),
	},
	parameters: { controls: { exclude: ["label"] } },
};
export const ExternalLabel: Story = {
	parameters: SELF_CONTAINED,
	render: () => (
		<div style={{ alignItems: "center", display: "flex" }}>
			<InputRadio id="external-choice" name="external" value="keep" />
			<label htmlFor="external-choice">Keep this place record</label>
		</div>
	),
};
export const AccessibleNameOnly: Story = {
	args: { "aria-label": "Select record 2962", label: undefined },
};
export const ExternalDescription: Story = {
	args: {
		"aria-describedby": "radio-help",
		messages: { info: "You can select only one record." },
	},
	decorators: [
		(Story) => (
			<Stack>
				<div id="radio-help">This choice controls the destination record.</div>
				<Story />
			</Stack>
		),
	],
};
export const Uncontrolled: Story = {
	parameters: SELF_CONTAINED,
	render: () => (
		<Options aria-label="Native destination" role="radiogroup">
			<InputRadio
				defaultChecked={true}
				label="Home"
				name="native-destination"
				value="home"
			/>
			<InputRadio label="Office" name="native-destination" value="office" />
		</Options>
	),
};

const DESTINATIONS = [
	{ label: "Home", value: "home" },
	{ label: "Office", value: "office" },
	{ label: "Unavailable", value: "unavailable" },
] as const;

const GroupExample = ({
	initial = "home",
	name = "destination",
}: {
	initial?: string;
	name?: string;
}): JSX.Element => {
	const [selected, setSelected] = useState(initial);
	return (
		<Stack>
			<Options aria-label="Destination" role="radiogroup">
				{DESTINATIONS.map(({ label, value }) => (
					<InputRadio
						checked={selected === value}
						disabled={value === "unavailable"}
						key={value}
						label={label}
						name={name}
						onChange={(event) => setSelected(event.currentTarget.value)}
						value={value}
					/>
				))}
			</Options>
			<output aria-live="polite">Selected: {selected || "none"}</output>
		</Stack>
	);
};
export const ControlledGroup: Story = {
	parameters: SELF_CONTAINED,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(canvas.getByText("Office"));
		await waitFor(async () =>
			expect(canvas.getByRole("radio", { name: "Office" })).toBeChecked(),
		);
		await expect(canvas.getByRole("radio", { name: "Home" })).not.toBeChecked();
		await expect(canvas.getByText("Selected: office")).toBeVisible();
	},
	render: () => <GroupExample />,
};
export const InitiallyEmptyGroup: Story = {
	parameters: SELF_CONTAINED,
	render: () => <GroupExample initial="" />,
};
export const IndependentGroups: Story = {
	parameters: SELF_CONTAINED,
	render: () => (
		<Stack>
			<section aria-label="First destination">
				<strong>First destination</strong>
				<GroupExample name="first-destination" />
			</section>
			<section aria-label="Second destination">
				<strong>Second destination</strong>
				<GroupExample initial="office" name="second-destination" />
			</section>
		</Stack>
	),
};
export const KeyboardNavigation: Story = {
	parameters: SELF_CONTAINED,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const home = canvas.getByRole("radio", { name: "Home" });
		const office = canvas.getByRole("radio", { name: "Office" });
		await userEvent.click(canvas.getByRole("button", { name: "Before group" }));
		await userEvent.tab();
		await expect(home).toHaveFocus();
		await userEvent.keyboard("{ArrowDown}");
		await waitFor(async () => expect(office).toBeChecked());
		await expect(office).toHaveFocus();
		await userEvent.keyboard("{ArrowDown} ");
		await waitFor(async () => expect(home).toBeChecked());
		await userEvent.tab();
		await expect(
			canvas.getByRole("button", { name: "After group" }),
		).toHaveFocus();
	},
	render: () => (
		<Stack>
			<Button variant="text">Before group</Button>
			<GroupExample />
			<Button variant="text">After group</Button>
			<div>
				Tab enters at the selected radio. Arrows select, skip disabled options,
				and wrap. Space never deselects.
			</div>
		</Stack>
	),
};

const RequiredFormExample = (): JSX.Element => {
	const [result, setResult] = useState("Not submitted");
	return (
		<form
			aria-label="Required destination"
			onReset={() => setResult("Not submitted")}
			onSubmit={(event) => {
				event.preventDefault();
				const destination = new FormData(event.currentTarget).get(
					"destination",
				);
				setResult(
					`Submitted: ${typeof destination === "string" ? destination : "none"}`,
				);
			}}
		>
			<Stack>
				<Options aria-label="Destination (required)" role="radiogroup">
					<InputRadio
						label="Home"
						name="destination"
						required={true}
						value="home"
					/>
					<InputRadio label="Office" name="destination" value="office" />
				</Options>
				<div style={{ display: "flex", gap: 16 }}>
					<Button type="submit">Submit</Button>
					<Button type="reset" variant="text">
						Reset
					</Button>
				</div>
				<output aria-live="polite">{result}</output>
			</Stack>
		</form>
	);
};
export const RequiredForm: Story = {
	parameters: SELF_CONTAINED,
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const form = canvas.getByRole("form", { name: "Required destination" });
		if (!(form instanceof HTMLFormElement))
			throw new Error("Native form is missing");
		await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
		await expect(form.checkValidity()).toBe(false);
		await expect(canvas.getByText("Not submitted")).toBeVisible();
		await userEvent.click(canvas.getByText("Office"));
		await expect([...new FormData(form)]).toEqual([["destination", "office"]]);
		await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
		await expect(canvas.getByText("Submitted: office")).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
		await expect(form.checkValidity()).toBe(false);
	},
	render: () => <RequiredFormExample />,
};

const CallbackExample = (): JSX.Element => {
	const [payload, setPayload] = useState("No change event yet");
	return (
		<Stack>
			<Options aria-label="Record to keep" role="radiogroup">
				{["record-1", "record-2"].map((value) => (
					<InputRadio
						key={value}
						label={value}
						name="keep-record"
						onChange={(event) =>
							setPayload(
								JSON.stringify({
									checked: event.currentTarget.checked,
									name: event.currentTarget.name,
									value: event.currentTarget.value,
								}),
							)
						}
						value={value}
					/>
				))}
			</Options>
			<output aria-live="polite">{payload}</output>
		</Stack>
	);
};
export const CallbackPayload: Story = {
	parameters: SELF_CONTAINED,
	render: () => <CallbackExample />,
};
export const StateMatrix: Story = {
	parameters: SELF_CONTAINED,
	render: () => (
		<Stack>
			{[false, true].map((checked) => (
				<section
					aria-label={checked ? "Selected states" : "Unselected states"}
					key={String(checked)}
				>
					<strong>{checked ? "Selected" : "Unselected"}</strong>
					<Options>
						<InputRadio
							checked={checked}
							label="Enabled"
							name={`enabled-${checked}`}
							onChange={fn()}
						/>
						<InputRadio
							checked={checked}
							disabled={true}
							label="Disabled"
							name={`disabled-${checked}`}
						/>
						<InputRadio
							checked={checked}
							label="Validation feedback"
							messages={{ error: "Review this choice." }}
							name={`error-${checked}`}
							onChange={fn()}
						/>
						<InputRadio
							checked={checked}
							label="Required"
							name={`required-${checked}`}
							onChange={fn()}
							required={true}
						/>
					</Options>
				</section>
			))}
			<div>
				Hover, press, and keyboard-focus enabled radios to inspect the live
				state layers. Validation changes feedback, not radio colors.
			</div>
		</Stack>
	),
};
