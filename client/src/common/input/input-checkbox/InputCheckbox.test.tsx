import { cleanup, render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { vi } from "vitest";
import InputCheckbox from "./InputCheckbox";

afterEach(cleanup);

const PROPS = {
	fieldName: "include",
	label: "Include record",
	lineId: "record-1",
	onChange: vi.fn(),
};

describe("Material checkbox", () => {
	it.each(["left", "right"] as const)(
		"associates a generated ID and toggles through the %s label",
		async (labelPlacement) => {
			const onChange = vi.fn();
			const view = render(
				<InputCheckbox
					{...PROPS}
					labelPlacement={labelPlacement}
					onChange={onChange}
				/>,
			);
			const checkbox = view.getByRole("checkbox", { name: PROPS.label });
			await userEvent.click(view.getByText(PROPS.label));
			expect(checkbox).toBeChecked();
			expect(onChange).toHaveBeenCalledWith(
				"record-1",
				"include",
				expect.anything(),
			);
			expect(checkbox).not.toHaveAttribute("fieldName");
		},
	);

	it("supports native keyboard toggling, disabled skipping and form values", async () => {
		const view = render(
			<form>
				<InputCheckbox {...PROPS} disabled={true} label="Disabled" />
				<InputCheckbox {...PROPS} value="record-1" />
			</form>,
		);
		const checkbox = view.getByRole("checkbox", { name: PROPS.label });
		await userEvent.tab();
		expect(checkbox).toHaveFocus();
		await userEvent.keyboard(" ");
		expect(checkbox).toBeChecked();
		const form = checkbox.closest("form");
		if (!form) throw new Error("Checkbox form is missing");
		expect(new FormData(form).get("include")).toBe("record-1");
	});

	it("exposes mixed state, selects on activation and synchronizes changed props", async () => {
		const view = render(<InputCheckbox {...PROPS} indeterminate={true} />);
		const checkbox = view.getByRole("checkbox") as HTMLInputElement;
		expect(checkbox.indeterminate).toBe(true);
		expect(checkbox).toBePartiallyChecked();
		await userEvent.click(checkbox);
		expect(checkbox).toBeChecked();
		expect(checkbox.indeterminate).toBe(false);
		view.rerender(
			<InputCheckbox {...PROPS} checked={true} indeterminate={false} />,
		);
		expect(checkbox).not.toHaveAttribute("aria-checked");
		view.rerender(
			<InputCheckbox {...PROPS} checked={false} indeterminate={true} />,
		);
		expect(checkbox.indeterminate).toBe(true);
	});

	it("returns to mixed after a click when the parent keeps it mixed", async () => {
		const view = render(<InputCheckbox {...PROPS} indeterminate={true} />);
		const checkbox = view.getByRole("checkbox");
		await userEvent.click(checkbox);
		expect(checkbox).not.toBePartiallyChecked();
		view.rerender(
			<InputCheckbox {...PROPS} indeterminate={true} onChange={vi.fn()} />,
		);
		expect(checkbox).toBePartiallyChecked();
	});

	it("forwards the input to object and callback refs and clears them", () => {
		const objectRef = createRef<HTMLInputElement>();
		const objectView = render(
			<InputCheckbox {...PROPS} inputRef={objectRef} />,
		);
		expect(objectRef.current).toBe(objectView.getByRole("checkbox"));
		objectView.unmount();
		expect(objectRef.current).toBeNull();

		const callbackRef = vi.fn();
		const callbackView = render(
			<InputCheckbox {...PROPS} inputRef={callbackRef} />,
		);
		expect(callbackRef).toHaveBeenLastCalledWith(
			callbackView.getByRole("checkbox"),
		);
		callbackView.unmount();
		expect(callbackRef).toHaveBeenLastCalledWith(null);
	});

	it("does not activate disabled mixed controls through their label", async () => {
		const onChange = vi.fn();
		const view = render(
			<InputCheckbox
				{...PROPS}
				disabled={true}
				indeterminate={true}
				onChange={onChange}
			/>,
		);
		await userEvent.click(view.getByText(PROPS.label));
		expect(onChange).not.toHaveBeenCalled();
		expect(view.getByRole("checkbox")).toBeDisabled();
	});

	it("selects a mixed checkbox even when its underlying checked value was true", async () => {
		const onChange = vi.fn();
		const view = render(
			<InputCheckbox
				{...PROPS}
				defaultChecked={true}
				indeterminate={true}
				onChange={onChange}
			/>,
		);
		const checkbox = view.getByRole("checkbox");
		await userEvent.click(checkbox);
		expect(checkbox).toBeChecked();
		expect(checkbox).not.toBePartiallyChecked();
		await userEvent.click(checkbox);
		expect(checkbox).not.toBeChecked();
		expect(onChange).toHaveBeenCalledTimes(2);
	});

	it("associates feedback, preserves caller descriptions and removes hidden IDs", () => {
		const view = render(
			<InputCheckbox
				{...PROPS}
				aria-describedby="help"
				messages={{ error: "Review this record." }}
			/>,
		);
		const checkbox = view.getByRole("checkbox");
		const error = view.getByRole("alert");
		expect(checkbox).toHaveAttribute("aria-invalid", "true");
		expect(checkbox).toHaveAttribute("aria-describedby", `help ${error.id}`);
		view.rerender(
			<InputCheckbox
				{...PROPS}
				aria-describedby="help"
				compact={true}
				messages={{ error: "Review this record." }}
			/>,
		);
		expect(checkbox).toHaveAttribute("aria-describedby", "help");
		expect(view.queryByRole("alert")).toBeNull();
	});

	it.each(["required", "isRequired"] as const)(
		"synchronizes %s with native validation and visible feedback",
		(property) => {
			const view = render(
				<InputCheckbox {...PROPS} {...{ [property]: true }} />,
			);
			const checkbox = view.getByRole("checkbox") as HTMLInputElement;
			expect(checkbox.required).toBe(true);
			expect(checkbox.validity.valueMissing).toBe(true);
			expect(view.getByText("* Required")).toBeTruthy();
			expect(checkbox).toHaveAccessibleName("Include record *");
		},
	);

	it("uses an 18px filled box inside a 48px target and 40px interaction layer", async () => {
		const view = render(<InputCheckbox {...PROPS} />);
		const checkbox = view.getByRole("checkbox");
		const target = checkbox.parentElement;
		const box = checkbox.nextElementSibling;
		if (!target || !box) throw new Error("Checkbox visual target is missing");
		const label = checkbox.closest("label");
		if (!label) throw new Error("Checkbox label is missing");
		label.style.setProperty("--md-sys-color-primary", "rgb(10, 80, 50)");
		label.style.setProperty(
			"--md-sys-color-on-surface-variant",
			"rgb(60, 70, 65)",
		);
		expect(checkbox.getBoundingClientRect().width).toBe(48);
		expect(checkbox.getBoundingClientRect().height).toBe(48);
		expect(box.getBoundingClientRect().width).toBe(18);
		expect(box.getBoundingClientRect().height).toBe(18);
		expect(getComputedStyle(target, "::before").width).toBe("40px");
		await userEvent.click(checkbox);
		await waitFor(() =>
			expect(getComputedStyle(box).backgroundColor).toBe("rgb(10, 80, 50)"),
		);
		expect(getComputedStyle(box, "::before").transform).toBe(
			"matrix(1, 0, 0, 1, 0, 0)",
		);
	});
});
