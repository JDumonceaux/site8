import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Switch from "./Switch";

describe("Switch", () => {
	it("uses M3 track and target dimensions with a labeled 16px handle", () => {
		render(<Switch id="dark-mode" label="Dark mode" />);

		const control = screen.getByRole("switch", { name: "Dark mode" });
		const trackStyle = globalThis.getComputedStyle(control, "::before");
		const thumb = control.querySelector<HTMLElement>("span");
		if (!thumb) {
			throw new Error("Expected switch thumb to render");
		}

		expect(globalThis.getComputedStyle(control).width).toBe("52px");
		expect(globalThis.getComputedStyle(control).height).toBe("48px");
		expect(trackStyle.width).toBe("52px");
		expect(trackStyle.height).toBe("32px");
		expect(globalThis.getComputedStyle(thumb).width).toBe("16px");
	});

	it("toggles through its label and shows the selected checkmark and handle size", async () => {
		const onCheckedChange = vi.fn();
		const user = userEvent.setup();
		render(
			<Switch
				id="dark-mode"
				label="Dark mode"
				onCheckedChange={onCheckedChange}
			/>,
		);

		await user.click(screen.getByText("Dark mode"));

		const control = screen.getByRole("switch", { name: "Dark mode" });
		const thumb = control.querySelector<HTMLElement>("span");
		if (!thumb) {
			throw new Error("Expected switch thumb to render");
		}
		const checkmark = thumb.querySelector<SVGElement>("svg");
		if (!checkmark) {
			throw new Error("Expected selected switch checkmark to render");
		}

		expect(control).toHaveAttribute("aria-checked", "true");
		expect(thumb).toHaveAttribute("data-state", "checked");
		await waitFor(() => {
			expect(globalThis.getComputedStyle(thumb).width).toBe("24px");
			expect(globalThis.getComputedStyle(checkmark).opacity).toBe("1");
		});
		expect(onCheckedChange).toHaveBeenCalledWith(true);
	});

	it("toggles from the keyboard", async () => {
		const user = userEvent.setup();
		render(<Switch id="dark-mode" label="Dark mode" />);
		const control = screen.getByRole("switch", { name: "Dark mode" });

		await user.tab();
		expect(control).toHaveFocus();
		await user.keyboard(" ");

		expect(control).toHaveAttribute("aria-checked", "true");
	});

	it.each(["{Enter}", " "])(
		"does not toggle with %s while disabled",
		async (key) => {
			const onCheckedChange = vi.fn();
			render(
				<Switch
					checked={true}
					disabled={true}
					id="dark-mode"
					label="Dark mode"
					onCheckedChange={onCheckedChange}
				/>,
			);
			const control = screen.getByRole("switch", { name: "Dark mode" });
			control.focus();
			await userEvent.keyboard(key);
			await userEvent.click(screen.getByText("Dark mode"));
			expect(onCheckedChange).not.toHaveBeenCalled();
			expect(control).toHaveAttribute("aria-checked", "true");
		},
	);

	it("uses M3 disabled track and handle opacity", () => {
		render(<Switch disabled={true} id="dark-mode" label="Dark mode" />);

		const control = screen.getByRole("switch", { name: "Dark mode" });
		const thumb = control.querySelector<HTMLElement>("span");
		if (!thumb) {
			throw new Error("Expected switch thumb to render");
		}

		expect(control).toBeDisabled();
		expect(globalThis.getComputedStyle(control, "::before").opacity).toBe(
			"0.12",
		);
		expect(globalThis.getComputedStyle(thumb).opacity).toBe("0.38");
	});
});
