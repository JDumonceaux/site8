import { SearchIcon } from "@common/icons";
import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import InputText from "./InputText";

const RenderStory = (args: ComponentProps<typeof InputText>): JSX.Element => {
	const [currentArgs, updateArgs] = useArgs<ComponentProps<typeof InputText>>();
	return (
		<InputText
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
	args: { label: "Surname", value: "", variant: "outlined" },
	argTypes: {
		label: { control: "text" },
		value: { control: "text" },
		variant: {
			control: {
				type: "select",
			},
			options: ["outlined", "filled"],
		},
	},
	component: InputText,
	render: RenderStory,
	title: "@common/input/InputText",
} satisfies Meta<typeof InputText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		id: "test",
		label: "Surname",
	},
};

export const Filled: Story = {
	args: {
		id: "filled",
		label: "Surname",
		value: "Patterson",
		variant: "filled",
	},
};

export const Outlined: Story = {
	args: {
		id: "outlined",
		label: "Surname",
		value: "Patterson",
		variant: "outlined",
	},
};

export const Placeholder: Story = {
	args: { placeholder: "Enter surname" },
};

export const Clearable: Story = {
	args: { isClearable: true, value: "Patterson" },
};

export const Disabled: Story = {
	args: { disabled: true, value: "Patterson" },
};

export const ReadOnly: Story = {
	args: { readOnly: true, value: "Patterson" },
};

export const Required: Story = {
	args: { isRequired: true },
};

export const Invalid: Story = {
	args: {
		messages: { error: "Enter a surname." },
	},
};

export const CharacterCounter: Story = {
	args: { isShowCounter: true, maxLength: 30, value: "Patterson" },
};

export const WithAdornment: Story = {
	args: {
		label: "Find a person",
		startAdornment: <SearchIcon isAriaHidden={true} />,
	},
};

export const Suggestions: Story = {
	args: {
		dataList: {
			data: [
				{ key: "geddis", value: "Geddis" },
				{ key: "lowry", value: "Lowry" },
				{ key: "patterson", value: "Patterson" },
			],
			id: "surname-suggestions",
		},
		isClearable: true,
	},
};

export const Compact: Story = {
	args: { compact: true, value: "Patterson" },
};

export const Alert: Story = {
	args: {
		id: "alert",
		isAlert: true,
		label: "Surname",
		messages: { info: "Parsed surname differs from the current value." },
		value: "Patterson",
	},
};

export const FilledEmpty: Story = {
	args: { isClearable: true, value: "", variant: "filled" },
};

export const DisabledFilled: Story = {
	args: { disabled: true, value: "Patterson", variant: "filled" },
};

export const InvalidFilled: Story = {
	args: {
		isClearable: true,
		messages: { error: "Enter a surname." },
		variant: "filled",
	},
};

export const WithAdornmentFilled: Story = {
	args: {
		label: "Find a person",
		startAdornment: <SearchIcon isAriaHidden={true} />,
		variant: "filled",
	},
};

export const PrefixAndSuffix: Story = {
	args: {
		endAdornment: "per year",
		label: "Amount",
		startAdornment: "USD",
		startAdornmentProps: { "aria-label": "US dollars" },
		value: "100",
	},
};

export const SupportingText: Story = {
	args: {
		isShowCounter: true,
		maxLength: 30,
		messages: { info: "Use the surname recorded in the original source." },
	},
};

export const LongLabel: Story = {
	args: { label: "Surname exactly as recorded in the original source" },
	parameters: {
		docs: {
			description: {
				story:
					"Labels stay on one line and establish a minimum field width. Provide sufficient layout space rather than truncating the label.",
			},
		},
	},
};

export const RightToLeft: Story = {
	args: {
		isClearable: true,
		startAdornment: <SearchIcon isAriaHidden={true} />,
		value: "Patterson",
		variant: "filled",
	},
	decorators: [
		(Story) => (
			<div dir="rtl">
				<Story />
			</div>
		),
	],
};
