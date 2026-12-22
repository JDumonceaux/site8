import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";
import DataState from "./DataState";

const meta = {
	args: { children: <p>Loaded content</p> },
	argTypes: {
		children: { control: false },
		emptyMessage: { control: "text" },
		errorMessage: { control: "text" },
		isEmpty: { control: "boolean" },
		isError: { control: "boolean" },
		isLoading: { control: "boolean" },
		loadingLines: { control: { max: 20, min: 0, type: "number" } },
		onRetry: { control: false },
	},
	component: DataState,
	title: "@common/DataState",
} satisfies Meta<typeof DataState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Loading: Story = { args: { isLoading: true } };
export const Empty: Story = {
	args: { emptyMessage: "No people found", isEmpty: true },
};
export const ErrorWithoutRetry: Story = {
	args: { errorMessage: "Unable to load people", isError: true },
};
export const ErrorWithRetry: Story = {
	args: {
		errorMessage: "Unable to load people",
		isError: true,
		onRetry: fn(),
	},
	play: async ({ args, canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole("button", { name: "Retry" }),
		);
		await expect(args.onRetry).toHaveBeenCalledOnce();
	},
};
