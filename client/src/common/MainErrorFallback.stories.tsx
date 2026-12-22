import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, userEvent, within } from "storybook/test";
import MainErrorFallback from "./MainErrorFallback";

// Without onRetry, Retry reloads the page, so every story supplies it.
const meta = {
	args: {
		error: new Error("Internal details"),
		onRetry: fn(),
		resetErrorBoundary: fn(),
	},
	argTypes: {
		error: { control: false },
		message: { control: "text" },
	},
	component: MainErrorFallback,
	title: "@common/MainErrorFallback",
} satisfies Meta<typeof MainErrorFallback>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const CustomMessage: Story = {
	args: { message: "The database is offline." },
};
export const Retry: Story = {
	play: async ({ args, canvasElement }) => {
		await userEvent.click(
			within(canvasElement).getByRole("button", { name: "Retry" }),
		);
		await expect(args.onRetry).toHaveBeenCalledOnce();
		await expect(args.resetErrorBoundary).toHaveBeenCalledOnce();
	},
};
