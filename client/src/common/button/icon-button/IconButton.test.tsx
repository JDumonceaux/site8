import { AddIcon, LocationIcon } from "@common/icons";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { emulateMedia } from "../../../test/displayModes";
import FilterButton from "../filter/FilterButton";
import IconButton from "./IconButton";

describe("IconButton", () => {
	it.each([
		["xs", 32, 20],
		["sm", 40, 24],
		["md", 56, 24],
		["lg", 96, 32],
		["xl", 136, 40],
	] as const)(
		"uses the %s dimensions and icon size",
		(size, height, iconSize) => {
			render(
				<IconButton aria-label="Add" size={size}>
					<AddIcon isAriaHidden={true} />
				</IconButton>,
			);
			const button = screen.getByRole("button", { name: "Add" });
			const icon = button.querySelector("svg");
			if (!icon) throw new Error("Expected an icon");
			expect(button.getBoundingClientRect().height).toBe(height);
			expect(icon.getBoundingClientRect().width).toBe(iconSize);
		},
	);

	it("supports narrow and wide widths and a 48px effective target", () => {
		render(
			<div style={{ display: "flex", gap: 48, padding: 32 }}>
				<IconButton aria-label="Narrow" size="sm" width="narrow">
					<AddIcon isAriaHidden={true} />
				</IconButton>
				<IconButton aria-label="Wide" size="sm" width="wide">
					<AddIcon isAriaHidden={true} />
				</IconButton>
			</div>,
		);
		const narrow = screen.getByRole("button", { name: "Narrow" });
		const rect = narrow.getBoundingClientRect();
		expect(rect.width).toBe(32);
		expect(
			screen.getByRole("button", { name: "Wide" }).getBoundingClientRect()
				.width,
		).toBe(52);
		expect(document.elementFromPoint(rect.left - 7, rect.top - 3)).toBe(narrow);
	});

	it("exposes controlled toggle state and changes its selected color", async () => {
		const { rerender } = render(
			<IconButton aria-label="Favorite" aria-pressed={false} variant="filled">
				<AddIcon isAriaHidden={true} />
			</IconButton>,
		);
		const button = screen.getByRole("button", { name: "Favorite" });
		button.style.setProperty(
			"--md-sys-color-surface-container",
			"rgb(240, 240, 240)",
		);
		button.style.setProperty("--md-sys-color-primary", "rgb(10, 80, 50)");
		await waitFor(() =>
			expect(getComputedStyle(button).backgroundColor).toBe(
				"rgb(240, 240, 240)",
			),
		);
		rerender(
			<IconButton aria-label="Favorite" aria-pressed={true} variant="filled">
				<AddIcon isAriaHidden={true} />
			</IconButton>,
		);
		await waitFor(() =>
			expect(getComputedStyle(button).backgroundColor).toBe("rgb(10, 80, 50)"),
		);
		expect(button).toHaveAttribute("aria-pressed", "true");
	});

	it.each(["filled", "outlined", "standard", "tonal"] as const)(
		"makes a selected %s button stand out with forced colors",
		async (variant) => {
			await emulateMedia({ "forced-colors": "active" });
			try {
				render(
					<>
						<IconButton aria-label="On" aria-pressed={true} variant={variant}>
							<AddIcon isAriaHidden={true} />
						</IconButton>
						<IconButton aria-label="Off" aria-pressed={false} variant={variant}>
							<AddIcon isAriaHidden={true} />
						</IconButton>
					</>,
				);
				const on = getComputedStyle(screen.getByRole("button", { name: "On" }));
				const off = getComputedStyle(
					screen.getByRole("button", { name: "Off" }),
				);
				expect(on.backgroundColor).not.toBe(off.backgroundColor);
				expect(on.color).not.toBe(off.color);
			} finally {
				await emulateMedia({});
			}
		},
	);

	it("preserves wrapper labels, keyboard activation, disabled behavior and active dots", async () => {
		const onClick = vi.fn();
		render(
			<>
				<IconButton aria-label="Open places list" onClick={onClick}>
					<LocationIcon isAriaHidden={true} />
				</IconButton>
				<FilterButton disabled={true} isActive={true} />
			</>,
		);
		const place = screen.getByRole("button", { name: "Open places list" });
		const filter = screen.getByRole("button", { name: "Remove filters" });
		await userEvent.tab();
		expect(place).toHaveFocus();
		await userEvent.keyboard("{Enter} ");
		expect(onClick).toHaveBeenCalledTimes(2);
		expect(filter).toBeDisabled();
		expect(
			filter.querySelector('[aria-hidden="true"]:not(svg)'),
		).toBeInTheDocument();
		expect(filter).not.toHaveAttribute("showActiveDot");
	});
});
