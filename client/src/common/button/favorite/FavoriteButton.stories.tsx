import type { Meta, StoryObj } from "@storybook/react";
import type { ComponentProps, JSX } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, within } from "storybook/test";
import FavoriteButton from "./FavoriteButton";

type FavoriteButtonProps = ComponentProps<typeof FavoriteButton>;

const meta = {
	args: { isFavorite: false, itemLabel: "Jane Doe", onToggle: fn() },
	component: FavoriteButton,
	title: "@common/FavoriteButton",
} satisfies Meta<typeof FavoriteButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NotFavorite: Story = {};
export const Favorite: Story = { args: { isFavorite: true } };
export const Disabled: Story = { args: { disabled: true } };

const RenderToggle = (args: FavoriteButtonProps): JSX.Element => {
	const [, updateArgs] = useArgs<FavoriteButtonProps>();
	return (
		<FavoriteButton
			{...args}
			onToggle={() => {
				args.onToggle();
				updateArgs({ isFavorite: !args.isFavorite });
			}}
		/>
	);
};

export const Toggle: Story = {
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		await userEvent.click(
			canvas.getByRole("button", { name: "Favorite Jane Doe" }),
		);
		await expect(
			await canvas.findByRole("button", { name: "Unfavorite Jane Doe" }),
		).toBeVisible();
	},
	render: RenderToggle,
};
