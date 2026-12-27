import type { Meta, StoryObj } from "@storybook/react";
import { type JSX, useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import styled from "styled-components";
import DatePicker, { type DatePickerProps } from "./DatePicker";

const StorySurface = styled.div`
	min-height: 420px;
`;

const meta = {
	args: {
		isOpen: true,
		onOpenChange: fn(),
		onSelect: fn(),
		value: "01/15/2020",
		variant: "docked",
	},
	argTypes: {
		anchorRef: { control: false },
		id: { control: false },
		isOpen: { control: "boolean" },
		labelledBy: { control: false },
		onOpenChange: { control: false },
		onSelect: { control: false },
		value: { control: "text" },
		variant: {
			control: "inline-radio",
			options: ["docked", "modal", "input"],
		},
	},
	component: DatePicker,
	parameters: {
		controls: {
			expanded: true,
			include: ["variant", "value", "isOpen"],
		},
	},
	title: "@common/DatePicker",
} satisfies Meta<typeof DatePicker>;
export default meta;

type Story = StoryObj<typeof meta>;

const ControlledPicker = ({
	variant,
}: {
	readonly variant: "docked" | "modal";
}): JSX.Element => {
	const [isOpen, setIsOpen] = useState(true);
	const [value, setValue] = useState("01/15/2020");
	return (
		<StorySurface>
			<button onClick={() => setIsOpen(true)} type="button">
				Open date picker
			</button>
			<DatePicker
				isOpen={isOpen}
				onOpenChange={setIsOpen}
				onSelect={setValue}
				value={value}
				variant={variant}
			/>
		</StorySurface>
	);
};

export const Docked: Story = {
	render: () => <ControlledPicker variant="docked" />,
};

export const Modal: Story = {
	render: () => <ControlledPicker variant="modal" />,
};

export const DateInput: Story = {
	args: {
		isOpen: false,
		value: "01/15/2020",
		variant: "input",
	},
	render: (args: DatePickerProps) => <DatePicker {...args} />,
};

export const InvalidDateInput: Story = {
	args: {
		isOpen: false,
		value: "invalid",
		variant: "input",
	},
	render: (args: DatePickerProps) => <DatePicker {...args} />,
};

export const ModalKeyboard: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await expect(
			canvas.getByRole("button", { name: "January 15, 2020" }),
		).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		const nextDay = canvas.getByRole("button", { name: "January 16, 2020" });
		await expect(nextDay).toHaveFocus();
		await userEvent.keyboard("{Enter}");
		await expect(nextDay.closest("td")).toHaveAttribute(
			"aria-selected",
			"true",
		);
		canvas.getByRole("button", { name: "OK" }).focus();
		await userEvent.keyboard("{Enter}");
		await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
	},
	render: () => <ControlledPicker variant="modal" />,
};
