// InputDate.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import InputDate from "./InputDate";

const RenderStory = (args: ComponentProps<typeof InputDate>): JSX.Element => {
	const [currentArgs, updateArgs] = useArgs<ComponentProps<typeof InputDate>>();
	return (
		<InputDate
			{...args}
			onChange={(event) => {
				args.onChange?.(event);
				updateArgs({ value: event.target.value });
			}}
			value={currentArgs.value}
		/>
	);
};

const meta: Meta<typeof InputDate> = {
	argTypes: {
		id: { control: "text" },
		onChange: { action: "changed" },
		type: {
			control: { type: "select" },
			options: ["date", "datetime-local", "month", "time", "week"],
		},
		value: { control: "text" },
	},
	component: InputDate,
	render: RenderStory,
	title: "@common/input/InputDate",
};

export default meta;
type Story = StoryObj<typeof InputDate>;

export const Default: Story = {
	args: {
		id: "input-date-default",
		label: "Date",
		type: "date",
		value: "",
	},
};

export const DateType: Story = {
	args: {
		id: "input-date-date",
		label: "Date",
		type: "date",
		value: "2023-01-01",
	},
};

export const DateTimeLocalType: Story = {
	args: {
		id: "input-date-datetime",
		label: "Date and time",
		type: "datetime-local",
		value: "2023-01-01T10:30",
	},
};

export const MonthType: Story = {
	args: {
		id: "input-date-month",
		label: "Month",
		type: "month",
		value: "2023-01",
	},
};

export const TimeType: Story = {
	args: {
		id: "input-date-time",
		label: "Time",
		type: "time",
		value: "10:30",
	},
};

export const WeekType: Story = {
	args: {
		id: "input-date-week",
		label: "Week",
		type: "week",
		value: "2023-W01",
	},
};
