import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import FavoriteButton from "./FavoriteButton";

afterEach(cleanup);

describe("FavoriteButton", () => {
	it.each([
		{
			fill: "none",
			isFavorite: false,
			name: "Favorite Jane Doe",
			title: "Not favorited",
		},
		{
			fill: "currentColor",
			isFavorite: true,
			name: "Unfavorite Jane Doe",
			title: "Favorited",
		},
	])(
		"offers $name when isFavorite is $isFavorite",
		({ fill, isFavorite, name, title }) => {
			render(
				<FavoriteButton
					isFavorite={isFavorite}
					itemLabel="Jane Doe"
					onToggle={vi.fn()}
				/>,
			);
			const button = screen.getByRole("button", { name });
			expect(button).toHaveAttribute("title", title);
			expect(button.querySelector("svg")).toHaveAttribute("fill", fill);
		},
	);

	it("uses custom titles", () => {
		const props = {
			favoriteTitle: "Pinned",
			itemLabel: "Jane Doe",
			notFavoriteTitle: "Not pinned",
			onToggle: vi.fn(),
		};
		const view = render(<FavoriteButton {...props} isFavorite={true} />);
		expect(screen.getByRole("button")).toHaveAttribute("title", "Pinned");
		view.rerender(<FavoriteButton {...props} isFavorite={false} />);
		expect(screen.getByRole("button")).toHaveAttribute("title", "Not pinned");
	});

	it("calls onToggle once per click", async () => {
		const onToggle = vi.fn();
		render(
			<FavoriteButton
				isFavorite={false}
				itemLabel="Jane Doe"
				onToggle={onToggle}
			/>,
		);
		await userEvent.click(screen.getByRole("button"));
		expect(onToggle).toHaveBeenCalledOnce();
	});

	it("does not toggle while disabled", () => {
		const onToggle = vi.fn();
		render(
			<FavoriteButton
				disabled={true}
				isFavorite={false}
				itemLabel="Jane Doe"
				onToggle={onToggle}
			/>,
		);
		const button = screen.getByRole("button");
		expect(button).toBeDisabled();
		button.click();
		expect(onToggle).not.toHaveBeenCalled();
	});
});
