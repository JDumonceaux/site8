import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import FilterButton from "./FilterButton";

type FilterButtonProps = ComponentProps<typeof FilterButton>;

const meta = {
	args: { isActive: false, onClick: fn() },
	argTypes: {
		"aria-label": {
			control: "text",
			description: "Replaces the default apply/remove wording.",
		},
		isActive: {
			control: "boolean",
			description: "Shows the active dot and changes the default label.",
		},
		size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
		variant: {
			control: "select",
			options: ["standard", "filled", "tonal", "outlined"],
		},
	},
	component: FilterButton,
	title: "@common/FilterButton",
} satisfies Meta<typeof FilterButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Active: Story = { args: { isActive: true } };
export const Disabled: Story = { args: { disabled: true } };
export const CustomLabel: Story = {
	args: { "aria-label": "Filters", isActive: true },
};

const RenderToggle = (args: FilterButtonProps): JSX.Element => {
	const [, updateArgs] = useArgs<FilterButtonProps>();
	return (
		<FilterButton
			{...args}
			onClick={(event) => {
				args.onClick?.(event);
				updateArgs({ isActive: !args.isActive });
			}}
		/>
	);
};

export const Toggle: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Apply filters" }),
		);
		await expect(
			await canvas.findByRole("button", { name: "Remove filters" }),
		).toBeVisible();
	},
	render: RenderToggle,
};
