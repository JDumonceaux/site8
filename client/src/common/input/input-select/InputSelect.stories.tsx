import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import InputSelect from "./InputSelect";

const RenderStory = (args: ComponentProps<typeof InputSelect>): JSX.Element => {
	const [currentArgs, updateArgs] =
		useArgs<ComponentProps<typeof InputSelect>>();
	return (
		<InputSelect
			{...args}
			onChange={(event) => {
				args.onChange?.(event);
				updateArgs({ value: event.target.value });
			}}
			value={currentArgs.value}
		/>
	);
};

const meta = {
	args: {
		dataList: [
			{ display: "Male", key: 0, value: 0 },
			{ display: "Female", key: 1, value: 1 },
			{ display: "Unknown", key: 2, value: 2 },
		],
		label: "Sex",
		value: 0,
		variant: "outlined",
	},
	argTypes: {
		variant: {
			control: { type: "select" },
			options: ["outlined", "filled"],
		},
	},
	component: InputSelect,
	render: RenderStory,
	title: "@common/input/InputSelect",
} satisfies Meta<typeof InputSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Outlined: Story = {
	args: { variant: "outlined" },
};

export const Filled: Story = {
	args: { variant: "filled" },
};

export const LeftLabel: Story = {
	args: { labelPlacement: "left", labelWidth: 100 },
};

export const LeftLabelFilled: Story = {
	args: { labelPlacement: "left", labelWidth: 100, variant: "filled" },
};

export const BlankSelection: Story = {
	args: { isShowBlankOption: true, value: "" },
};

export const Placeholder: Story = {
	args: { placeholder: "Choose a sex", value: "placeholder" },
};

export const Required: Story = {
	args: { isRequired: true, isShowBlankOption: true, value: "" },
};

export const Alert: Story = {
	args: {
		isAlert: true,
		messages: { info: "Parsed sex differs from the current value." },
	},
};

export const Compact: Story = {
	args: { compact: true },
};

export const Disabled: Story = {
	args: { disabled: true },
};

export const Invalid: Story = {
	args: {
		messages: { error: "Select a value." },
	},
};

export const DisabledFilled: Story = {
	args: { disabled: true, variant: "filled" },
};

export const InvalidFilled: Story = {
	args: { messages: { error: "Select a value." }, variant: "filled" },
};

export const RequiredNative: Story = {
	args: { isShowBlankOption: true, required: true, value: "" },
};
