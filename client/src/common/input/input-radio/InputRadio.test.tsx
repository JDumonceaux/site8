import Button from "@common/button/Button";
import { cleanup, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { vi } from "vitest";
import InputRadio from "./InputRadio";

afterEach(cleanup);

describe("Material radio button", () => {
	it("generates associated IDs, preserves numeric labels, and selects through inline labels", async () => {
		const onChange = vi.fn();
		const view = render(
			<>
				<InputRadio label="First" name="choice" onChange={onChange} />
				<InputRadio label={0} name="choice" />
			</>,
		);
		const first = view.getByRole("radio", { name: "First" });
		const second = view.getByRole("radio", { name: "0" });
		expect(first.id).not.toBe(second.id);
		expect(first.closest("label")).toHaveAttribute("for", first.id);
		await userEvent.click(view.getByText("First"));
		expect(first).toBeChecked();
		expect(onChange).toHaveBeenCalledTimes(1);
		await userEvent.click(view.getByText("0"));
		expect(second).toBeChecked();
		expect(first).not.toBeChecked();
	});

	it("preserves external labels and forwards a native input ref", async () => {
		const inputRef = createRef<HTMLInputElement>();
		const view = render(
			<>
				<InputRadio id="external-radio" inputRef={inputRef} />
				<label htmlFor="external-radio">External choice</label>
			</>,
		);
		const radio = view.getByRole("radio", { name: "External choice" });
		await userEvent.click(view.getByText("External choice"));
		expect(radio).toBeChecked();
		expect(inputRef.current).toBe(radio);
		expect(radio.getBoundingClientRect().height).toBe(48);
	});

	it("tabs into the selected option, wraps arrows, skips disabled options, and cannot deselect with Space", async () => {
		const onChange = vi.fn();
		const view = render(
			<>
				<Button>Before</Button>
				<div aria-label="Choice" role="radiogroup">
					<InputRadio label="First" name="choice" onChange={onChange} />
					<InputRadio
						defaultChecked={true}
						label="Second"
						name="choice"
						onChange={onChange}
					/>
					<InputRadio disabled={true} label="Unavailable" name="choice" />
				</div>
				<Button>After</Button>
			</>,
		);
		const first = view.getByRole("radio", { name: "First" });
		const second = view.getByRole("radio", { name: "Second" });
		await userEvent.tab();
		await userEvent.tab();
		expect(second).toHaveFocus();
		await userEvent.keyboard("{ArrowRight}");
		expect(first).toHaveFocus();
		expect(first).toBeChecked();
		expect(second).not.toBeChecked();
		await userEvent.keyboard("{ArrowUp}");
		expect(second).toHaveFocus();
		expect(second).toBeChecked();
		expect(onChange).toHaveBeenCalledTimes(2);
		await userEvent.keyboard(" ");
		expect(second).toBeChecked();
		expect(onChange).toHaveBeenCalledTimes(2);
		await userEvent.tab();
		expect(view.getByRole("button", { name: "After" })).toHaveFocus();
	});

	it("allows an initially empty group and native reverse-tab entry", async () => {
		const view = render(
			<>
				<InputRadio label="First" name="choice" />
				<InputRadio label="Last" name="choice" />
				<Button>After</Button>
			</>,
		);
		await userEvent.click(view.getByRole("button"));
		await userEvent.tab({ shift: true });
		expect(view.getByRole("radio", { name: "Last" })).toHaveFocus();
		expect(view.getByRole("radio", { name: "Last" })).not.toBeChecked();
		await userEvent.keyboard(" ");
		expect(view.getByRole("radio", { name: "Last" })).toBeChecked();
	});

	it.each(["required", "isRequired"] as const)(
		"supports %s, actual form values and native reset",
		async (property) => {
			const view = render(
				<form>
					<InputRadio
						label="Home"
						name="destination"
						value="home"
						{...{ [property]: true }}
					/>
					<InputRadio label="Office" name="destination" value="office" />
					<Button type="reset">Reset</Button>
				</form>,
			);
			const home = view.getByRole("radio", { name: "Home *" });
			if (!(home instanceof HTMLInputElement) || !home.form)
				throw new Error("Native radio form is missing");
			expect(home.validity.valueMissing).toBe(true);
			await userEvent.click(view.getByText("Office"));
			expect(home.validity.valueMissing).toBe(false);
			expect([...new FormData(home.form)]).toEqual([["destination", "office"]]);
			expect(view.getByText("* Required")).toBeVisible();
			await userEvent.click(view.getByRole("button", { name: "Reset" }));
			expect(home.validity.valueMissing).toBe(true);
		},
	);

	it("associates shared feedback while keeping Material colors and caller description IDs", async () => {
		const view = render(
			<InputRadio
				aria-describedby="help"
				label="Choice"
				messages={{ error: "Select an option." }}
			/>,
		);
		const radio = view.getByRole("radio");
		const error = view.getByRole("alert");
		expect(radio).toHaveAttribute("aria-invalid", "true");
		expect(radio).toHaveAttribute("aria-describedby", `help ${error.id}`);
		const icon = radio.nextElementSibling;
		if (!icon) throw new Error("Radio indicator is missing");
		const target = radio.parentElement;
		if (!target) throw new Error("Radio target is missing");
		target.style.setProperty("--md-sys-color-primary", "rgb(10, 80, 50)");
		await userEvent.click(radio);
		await waitFor(() =>
			expect(getComputedStyle(icon).color).toBe("rgb(10, 80, 50)"),
		);
		view.rerender(
			<InputRadio
				aria-describedby="help"
				compact={true}
				label="Choice"
				messages={{ error: "Select an option." }}
			/>,
		);
		expect(radio).toHaveAttribute("aria-describedby", "help");
		expect(radio).toHaveAttribute("aria-invalid", "true");
		expect(view.queryByRole("alert")).toBeNull();
	});

	it("renders a 20px ring and 10px selected dot inside a 48px target and 40px state layer", async () => {
		const view = render(<InputRadio label="Choice" />);
		const radio = view.getByRole("radio");
		const target = radio.parentElement;
		const icon = radio.nextElementSibling;
		if (!target || !icon) throw new Error("Radio artwork is missing");
		expect(radio.getBoundingClientRect().width).toBe(48);
		expect(radio.getBoundingClientRect().height).toBe(48);
		expect(icon.getBoundingClientRect().width).toBe(20);
		expect(getComputedStyle(target, "::before").width).toBe("40px");
		await userEvent.click(radio);
		await waitFor(() =>
			expect(getComputedStyle(icon, "::before").transform).toBe(
				"matrix(1, 0, 0, 1, 0, 0)",
			),
		);
		expect(getComputedStyle(icon, "::before").width).toBe("10px");
	});

	it("does not activate disabled options through labels and suppresses their state layer", async () => {
		const onChange = vi.fn();
		const view = render(
			<InputRadio disabled={true} label="Unavailable" onChange={onChange} />,
		);
		const radio = view.getByRole("radio");
		await userEvent.click(view.getByText("Unavailable"));
		expect(radio).not.toBeChecked();
		expect(onChange).not.toHaveBeenCalled();
		const target = radio.parentElement;
		if (!target) throw new Error("Radio target is missing");
		expect(getComputedStyle(target, "::before").opacity).toBe("0");
	});

	it("retains controlled checked state and a native change event", async () => {
		const onChange = vi.fn();
		const view = render(
			<InputRadio checked={false} label="Choice" onChange={onChange} />,
		);
		const radio = view.getByRole("radio");
		await userEvent.click(radio);
		expect(onChange).toHaveBeenCalledOnce();
		expect(onChange.mock.calls[0]?.[0].target).toBe(radio);
		expect(radio).not.toBeChecked();
		view.rerender(
			<InputRadio checked={true} label="Choice" onChange={onChange} />,
		);
		expect(radio).toBeChecked();
		expect(radio).not.toHaveAttribute("aria-checked");
	});
});
