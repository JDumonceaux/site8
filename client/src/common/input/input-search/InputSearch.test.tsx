import { cleanup, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import InputSearch from "./InputSearch";

afterEach(cleanup);

describe("InputSearch", () => {
	it("uses a rounded search surface and a 48px search action", async () => {
		const user = userEvent.setup();
		const onSearch = vi.fn();
		const view = render(
			<InputSearch onSearch={onSearch} placeholder="Search" />,
		);
		const input = view.getByRole("textbox", { name: "Search" });
		const control = input.parentElement?.parentElement?.parentElement;
		expect(control).toBeInstanceOf(HTMLElement);
		if (!control) throw new Error("Missing search control");
		control.style.transition = "none";
		control.style.setProperty(
			"--md-sys-color-surface-container-high",
			"rgb(30, 40, 50)",
		);
		control.style.setProperty("--md-sys-color-on-surface", "rgb(30, 40, 50)");
		expect(getComputedStyle(control).backgroundColor).toBe("rgb(30, 40, 50)");
		expect(getComputedStyle(control).borderRadius).toBe("9999px");
		const button = view.getByRole("button", { name: "Find record" });
		expect(button.getBoundingClientRect().width).toBe(48);
		expect(button.getBoundingClientRect().height).toBe(48);
		await user.click(button);
		await user.type(input, "Canada{Enter}");
		expect(onSearch).toHaveBeenCalledTimes(2);
	});

	it("keeps clear and custom adornments working without a search action", async () => {
		const user = userEvent.setup();
		const view = render(
			<InputSearch endAdornment={<span>Extra</span>} isClearable={true} />,
		);
		const input = view.getByRole("textbox", { name: "Search" });
		expect(view.getByText("Extra")).toBeInTheDocument();
		expect(
			view.queryByRole("button", { name: "Find record" }),
		).not.toBeInTheDocument();
		await user.type(input, "Canada");
		await user.click(view.getByRole("button", { name: "clear contents" }));
		expect(input).toHaveValue("");
		expect(input).toHaveFocus();
	});

	it("keeps the input and clear action usable in a narrow search bar", async () => {
		const user = userEvent.setup();
		const view = render(
			<div data-testid="narrow-container" style={{ width: 150 }}>
				<InputSearch isClearable={true} onSearch={vi.fn()} />
			</div>,
		);
		const input = view.getByRole("textbox", { name: "Search" });
		await user.type(input, "1234");
		const clear = view.getByRole("button", { name: "clear contents" });
		expect(input.getBoundingClientRect().width).toBeGreaterThanOrEqual(40);
		expect(clear.getBoundingClientRect().right).toBeLessThanOrEqual(
			view.getByTestId("narrow-container").getBoundingClientRect().right,
		);
	});

	it("preserves string adornment descriptions", () => {
		const view = render(<InputSearch startAdornment="ID" />);
		expect(
			view.getByRole("textbox", { name: "Search" }),
		).toHaveAccessibleDescription("ID");
	});

	it("disables the search action when the input is disabled", () => {
		const view = render(<InputSearch disabled={true} onSearch={vi.fn()} />);
		expect(view.getByRole("textbox", { name: "Search" })).toBeDisabled();
		expect(view.getByRole("button", { name: "Find record" })).toBeDisabled();
	});
});
