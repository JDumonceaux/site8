import type { Meta, StoryObj } from "@storybook/react";
import { type ComponentProps, type JSX, useState } from "react";
import { fn } from "storybook/test";
import InputSearch from "./InputSearch";

const RenderStory = (args: ComponentProps<typeof InputSearch>): JSX.Element => {
	const [value, setValue] = useState(String(args.value ?? ""));
	const [previousValue, setPreviousValue] = useState(args.value);
	if (previousValue !== args.value) {
		setPreviousValue(args.value);
		setValue(String(args.value ?? ""));
	}
	return (
		<InputSearch
			{...args}
			onChange={(event) => {
				args.onChange?.(event);
				setValue(event.target.value);
			}}
			value={value}
		/>
	);
};

const meta = {
	args: {
		isClearable: true,
		placeholder: "Search",
		value: "",
	},
	argTypes: {
		compact: {
			control: "boolean",
			description: "Hides supporting text below the search bar.",
		},
		disabled: { control: "boolean" },
		isClearable: {
			control: "boolean",
			description: "Shows a clear action when the input has a value.",
		},
		messages: { control: "object" },
		onChange: { control: false },
		onSearch: {
			control: false,
			description: "Enables the search button and Enter-key submission.",
		},
		placeholder: { control: "text" },
		readOnly: { control: "boolean" },
		value: { control: "text" },
	},
	component: InputSearch,
	render: RenderStory,
	title: "@common/input/InputSearch",
} satisfies Meta<typeof InputSearch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: { onSearch: fn() },
};

export const SearchAsYouType: Story = {
	args: { "aria-label": "Search places", placeholder: "Search places" },
};

export const Populated: Story = {
	args: { onSearch: fn(), value: "Northern Ireland" },
};

export const Disabled: Story = {
	args: { disabled: true, onSearch: fn(), value: "Canada" },
};

export const ReadOnly: Story = {
	args: { onSearch: fn(), readOnly: true, value: "Canada" },
};

export const Invalid: Story = {
	args: {
		messages: { error: "Enter a valid person ID." },
		onSearch: fn(),
		value: "abc",
	},
};

export const SupportingText: Story = {
	args: {
		"aria-label": "Search places",
		messages: { info: "Enter at least two characters." },
		placeholder: "Search places",
	},
};

export const Compact: Story = {
	args: { compact: true, onSearch: fn(), value: "12345" },
};

export const Narrow: Story = {
	args: { compact: true, onSearch: fn(), value: "12345" },
	decorators: [
		(Story) => (
			<div style={{ width: 150 }}>
				<Story />
			</div>
		),
	],
};

export const RightToLeft: Story = {
	args: { onSearch: fn(), value: "Canada" },
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};
