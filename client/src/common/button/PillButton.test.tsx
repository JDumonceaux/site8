import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import PillButton from "./PillButton";

afterEach(cleanup);

describe("PillButton", () => {
	it("announces and marks its pressed state", () => {
		const view = render(<PillButton>Notes</PillButton>);
		const button = screen.getByRole("button", { name: "Notes" });
		button.style.setProperty("--md-sys-color-primary", "rgb(0, 100, 80)");
		expect(button).toHaveAttribute("aria-pressed", "false");
		expect(getComputedStyle(button).boxShadow).not.toContain("inset");

		view.rerender(<PillButton isPressed={true}>Notes</PillButton>);
		expect(button).toHaveAttribute("aria-pressed", "true");
		expect(getComputedStyle(button).boxShadow).toContain("inset");
	});

	it("keeps its label readable on the transparent background when pressed", async () => {
		const { container } = render(
			<PillButton isPressed={true}>Notes</PillButton>,
		);
		container.style.setProperty("--md-sys-color-primary", "rgb(0, 100, 80)");
		container.style.setProperty(
			"--md-sys-color-inverse-on-surface",
			"rgb(255, 255, 255)",
		);
		const button = screen.getByRole("button", { name: "Notes" });
		// The colors change through a transition.
		await waitFor(() => {
			const style = getComputedStyle(button);
			expect(style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
			expect(style.color).toBe("rgb(0, 100, 80)");
		});
	});

	it("calls onClick without submitting a surrounding form", async () => {
		const onClick = vi.fn();
		const onSubmit = vi.fn((event: React.SubmitEvent) => {
			event.preventDefault();
		});
		render(
			<form onSubmit={onSubmit}>
				<PillButton onClick={onClick}>Notes</PillButton>
			</form>,
		);
		await userEvent.click(screen.getByRole("button"));
		expect(onClick).toHaveBeenCalledOnce();
		expect(onSubmit).not.toHaveBeenCalled();
	});

	it("does not respond while disabled", () => {
		const onClick = vi.fn();
		render(
			<PillButton disabled={true} onClick={onClick}>
				Notes
			</PillButton>,
		);
		const button = screen.getByRole("button");
		expect(button).toBeDisabled();
		button.click();
		expect(onClick).not.toHaveBeenCalled();
	});
});
