import { AddIcon, SaveIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import styled from "styled-components";
import Button, { type ButtonProps } from "./Button";
import { MATERIAL_VARIANTS, SHAPES, SIZES, VARIANTS } from "./buttonVariants";

const Row = styled.div`
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 16px;
	min-height: 48px;
`;
const Stack = styled.div`
	display: flex;
	flex-direction: column;
	gap: 24px;
`;
const StateGroup = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	padding-block: 8px;
`;

const meta = {
	args: {
		children: "Save changes",
		disabled: false,
		isFullWidth: false,
		onClick: fn(),
		shape: "round",
		size: "sm",
		type: "button",
		variant: "filled",
	},
	argTypes: {
		$active: {
			control: "boolean",
			description:
				"Legacy selection fallback when aria-pressed and selected are omitted.",
		},
		$selected: {
			control: "boolean",
			description:
				"Legacy controlled selection, also exposed through aria-pressed.",
		},
		"aria-pressed": {
			control: "select",
			description:
				"Controlled toggle state. Caller updates selection. Overrides legacy selected/active props.",
			options: [undefined, false, true, "mixed"],
		},
		children: {
			control: "text",
			description: "Concise, single-line sentence-case label.",
		},
		disabled: {
			control: "boolean",
			description:
				"Native disabled behavior; independently dims content and container.",
		},
		isFullWidth: {
			control: "boolean",
			description: "Fill the container without clipping the label.",
		},
		onClick: {
			description:
				"Native click handler, including Enter and Space activation.",
		},
		shape: {
			control: "inline-radio",
			description:
				"Resting shape. Selected toggles invert round/square; pressing uses the size-specific pressed shape.",
			options: SHAPES,
		},
		size: {
			control: "inline-radio",
			description:
				"Visual heights: 32, 40, 56, 96, 136px. XS/S have invisible 48px minimum hit areas.",
			options: SIZES,
		},
		type: {
			control: "select",
			description:
				"Defaults to button; submit/reset retain native form behavior.",
			options: ["button", "submit", "reset"],
		},
		variant: {
			control: "select",
			description:
				"Five Material styles. Aliases: primary=filled, secondary=tonal, ghost=outlined, discreet=text.",
			options: VARIANTS,
		},
	},
	component: Button,
	parameters: {
		controls: {
			include: [
				"children",
				"variant",
				"size",
				"shape",
				"disabled",
				"isFullWidth",
				"type",
				"aria-pressed",
				"$selected",
				"$active",
			],
		},
	},
	title: "@common/Button",
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Elevated: Story = { args: { variant: "elevated" } };
export const Filled: Story = { args: { variant: "filled" } };
export const Tonal: Story = { args: { variant: "tonal" } };
export const Outlined: Story = { args: { variant: "outlined" } };
export const Text: Story = { args: { variant: "text" } };
export const ExtraSmall: Story = { args: { size: "xs" } };
export const Small: Story = { args: { size: "sm" } };
export const Medium: Story = { args: { size: "md" } };
export const Large: Story = { args: { children: "Save", size: "lg" } };
export const ExtraLarge: Story = { args: { children: "Save", size: "xl" } };
export const Square: Story = { args: { shape: "square" } };
export const Disabled: Story = { args: { disabled: true } };
export const Selected: Story = { args: { "aria-pressed": true } };
export const Unselected: Story = { args: { "aria-pressed": false } };
export const FullWidth: Story = { args: { isFullWidth: true } };
export const LongLabel: Story = {
	args: { children: "Add this record to the research collection" },
};

export const LeadingIcon: Story = {
	parameters: { controls: { exclude: ["children"] } },
	render: (args) => (
		<Button {...args}>
			<SaveIcon isAriaHidden={true} />
			{args.children}
		</Button>
	),
};
export const TrailingIcon: Story = {
	render: (args) => (
		<Button {...args}>
			{args.children}
			<AddIcon isAriaHidden={true} />
		</Button>
	),
};
export const RightToLeft: Story = {
	args: { children: "حفظ التغييرات" },
	render: (args) => (
		<div dir="rtl">
			<Button {...args}>
				<SaveIcon isAriaHidden={true} />
				{args.children}
			</Button>
		</div>
	),
};
export const AllVariants: Story = {
	parameters: { controls: { exclude: ["children", "variant"] } },
	render: (args) => (
		<Row>
			{MATERIAL_VARIANTS.map((variant) => (
				<Button key={variant} {...args} variant={variant}>
					{variant}
				</Button>
			))}
		</Row>
	),
};
export const LegacyAliases: Story = {
	parameters: { controls: { exclude: ["children", "variant"] } },
	render: (args) => (
		<Row>
			{(["primary", "secondary", "ghost", "discreet"] as const).map(
				(variant) => (
					<Button key={variant} {...args} variant={variant}>
						{variant}
					</Button>
				),
			)}
		</Row>
	),
};
export const AllSizes: Story = {
	parameters: { controls: { exclude: ["children", "size"] } },
	render: (args) => (
		<Stack>
			{SIZES.map((size) => (
				<Row key={size}>
					<Button {...args} size={size}>
						<AddIcon isAriaHidden={true} />
						{size.toUpperCase()}
					</Button>
				</Row>
			))}
		</Stack>
	),
};
export const StateMatrix: Story = {
	parameters: {
		controls: {
			include: ["size", "shape"],
		},
	},
	render: ({ shape, size }) => (
		<Stack>
			{MATERIAL_VARIANTS.map((variant) => (
				<section aria-label={`${variant} states`} key={variant}>
					<strong>{variant}</strong>
					<StateGroup>
						<Button shape={shape} size={size} variant={variant}>
							Action
						</Button>
						<Button
							aria-pressed={false}
							shape={shape}
							size={size}
							variant={variant}
						>
							Unselected
						</Button>
						<Button
							aria-pressed={true}
							shape={shape}
							size={size}
							variant={variant}
						>
							Selected
						</Button>
						<Button disabled={true} shape={shape} size={size} variant={variant}>
							Disabled
						</Button>
						<Button
							aria-pressed={true}
							disabled={true}
							shape={shape}
							size={size}
							variant={variant}
						>
							Disabled selected
						</Button>
					</StateGroup>
				</section>
			))}
		</Stack>
	),
};

const RenderInteractiveToggle = (args: ButtonProps): React.JSX.Element => {
	const [current, updateArgs] = useArgs<ButtonProps>();
	return (
		<Button
			{...args}
			onClick={(event) => {
				updateArgs({
					"aria-pressed": !(
						current["aria-pressed"] === true ||
						current["aria-pressed"] === "true"
					),
				});
				args.onClick?.(event);
			}}
		/>
	);
};

export const InteractiveToggle: Story = {
	args: { "aria-pressed": false, children: "Include record", onClick: fn() },
	play: async ({ canvasElement }) => {
		const button = within(canvasElement).getByRole("button", {
			name: "Include record",
		});
		await expect(button).toHaveAttribute("aria-pressed", "false");
		await userEvent.click(button);
		await waitFor(async () =>
			expect(button).toHaveAttribute("aria-pressed", "true"),
		);
		await userEvent.keyboard(" ");
		await waitFor(async () =>
			expect(button).toHaveAttribute("aria-pressed", "false"),
		);
	},
	render: RenderInteractiveToggle,
};

const KeyboardExample = (args: ButtonProps): React.JSX.Element => {
	const [count, setCount] = useState(0);
	return (
		<Stack>
			<Row>
				<Button {...args} onClick={() => setCount((value) => value + 1)}>
					Activate
				</Button>
				<Button {...args} disabled={true}>
					Unavailable
				</Button>
				<Button {...args}>Next</Button>
			</Row>
			<output aria-live="polite">Activations: {count}</output>
			<div>
				Tab moves focus, skipping disabled buttons. Enter and Space activate.
			</div>
		</Stack>
	);
};
export const KeyboardInteraction: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const button = canvas.getByRole("button", { name: "Activate" });
		await userEvent.click(button);
		await userEvent.keyboard("{Enter} ");
		await expect(canvas.getByText("Activations: 3")).toBeVisible();
		await userEvent.tab();
		await expect(canvas.getByRole("button", { name: "Next" })).toHaveFocus();
	},
	render: (args) => <KeyboardExample {...args} />,
};

const FormExample = (args: ButtonProps): React.JSX.Element => {
	const [result, setResult] = useState("Not submitted");
	return (
		<form
			onReset={() => setResult("Reset")}
			onSubmit={(event) => {
				event.preventDefault();
				const data = new FormData(
					event.currentTarget,
					event.nativeEvent.submitter,
				);
				const action = data.get("action");
				setResult(`Submitted: ${typeof action === "string" ? action : "none"}`);
			}}
		>
			<Stack>
				<Row>
					<Button {...args} type="button">
						No submission
					</Button>
					<Button {...args} name="action" type="submit" value="save">
						Submit
					</Button>
					<Button {...args} type="reset" variant="text">
						Reset
					</Button>
				</Row>
				<output aria-live="polite">{result}</output>
			</Stack>
		</form>
	);
};
export const NativeForm: Story = {
	parameters: { controls: { disable: true } },
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "No submission" }),
		);
		await expect(canvas.getByText("Not submitted")).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Submit" }));
		await expect(canvas.getByText("Submitted: save")).toBeVisible();
		await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
		await expect(
			canvas.getByText("Reset", { selector: "output" }),
		).toBeVisible();
	},
	render: (args) => <FormExample {...args} />,
};
