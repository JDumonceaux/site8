import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import DatePickerAdornment from "./DatePickerAdornment";

type AdornmentProps = ComponentProps<typeof DatePickerAdornment>;

const RenderStory = (args: AdornmentProps): JSX.Element => {
	const [, updateArgs] = useArgs<AdornmentProps>();
	return (
		<div style={{ minHeight: 420 }}>
			<DatePickerAdornment
				{...args}
				onOpenChange={(isOpen) => {
					args.onOpenChange(isOpen);
					updateArgs({ isOpen });
				}}
				onSelect={(value) => {
					args.onSelect(value);
					updateArgs({ value });
				}}
			/>
		</div>
	);
};

const meta = {
	args: {
		isOpen: false,
		onOpenChange: fn(),
		onSelect: fn(),
		value: "01/15/2020",
	},
	argTypes: {
		value: { control: "text" },
		variant: { control: "inline-radio", options: ["docked", "modal", "input"] },
	},
	component: DatePickerAdornment,
	render: RenderStory,
	title: "@common/DatePickerAdornment",
} satisfies Meta<typeof DatePickerAdornment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const Docked: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Open date picker" }),
		);
		// It fades in, so it is not visible on the first frame.
		await waitFor(async () => {
			await expect(canvas.getByRole("dialog")).toBeVisible();
		});
	},
};
export const Modal: Story = { args: { isOpen: true, variant: "modal" } };
