import { parseCssPixels } from "@lib/utils/parseCssPixels";
import {
	act,
	cleanup,
	fireEvent,
	render,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import Input from "../../Input";

afterEach(cleanup);

const OPTIONS = [{ key: "1", value: "Antrim" }];

describe("Input.Text alerts", () => {
	it.each([true, false, undefined])(
		"uses the alert background only when isAlert is true (%s)",
		(isAlert) => {
			const view = render(<Input.Text isAlert={isAlert} label="Surname" />);
			const input = view.getByRole("textbox");
			input.style.setProperty(
				"--md-sys-color-tertiary-container",
				"rgb(239, 224, 182)",
			);
			expect(getComputedStyle(input).backgroundColor).toBe(
				isAlert ? "rgb(239, 224, 182)" : "rgba(0, 0, 0, 0)",
			);
			expect(input).not.toHaveAttribute("isAlert");
			expect(input).not.toHaveAttribute("$isAlert");
		},
	);

	it("preserves alerts through focus and disabled validation states and clears them dynamically", () => {
		const view = render(<Input.Text isAlert={true} label="Surname" />);
		const input = view.getByRole("textbox");
		input.style.setProperty(
			"--md-sys-color-tertiary-container",
			"rgb(239, 224, 182)",
		);
		act(() => input.focus());
		expect(getComputedStyle(input).backgroundColor).toBe("rgb(239, 224, 182)");
		view.rerender(
			<Input.Text
				disabled={true}
				isAlert={true}
				isError={true}
				label="Surname"
			/>,
		);
		expect(input).toBeDisabled();
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(getComputedStyle(input).backgroundColor).toBe("rgb(239, 224, 182)");
		view.rerender(<Input.Text label="Surname" />);
		expect(getComputedStyle(input).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});
});

describe("text-field variants", () => {
	it.each(["light", "dark"] as const)(
		"keeps native date text and picker in the surrounding %s palette",
		(colorScheme) => {
			const view = render(
				<div style={{ colorScheme }}>
					<Input.Date label="Edit Date" />
					<Input.Text label="Name" />
				</div>,
			);
			view.container.style.setProperty(
				"--md-sys-color-on-surface",
				"light-dark(rgb(23, 29, 26), rgb(225, 228, 223))",
			);
			const date = view.getByLabelText("Edit Date");
			expect(getComputedStyle(date).colorScheme).toBe(colorScheme);
			expect(getComputedStyle(date).color).toBe(
				getComputedStyle(view.getByLabelText("Name")).color,
			);
		},
	);

	it.each(["outlined", "filled"] as const)(
		"keeps the %s label clear of text across focus, value, and clear states",
		async (variant) => {
			const view = render(
				<Input.Text isClearable={true} label="Surname" variant={variant} />,
			);
			const input = view.getByRole("textbox");
			const text = view.getByText("Surname");
			const label = text.closest("label");
			expect(label).not.toBeNull();
			expect(getComputedStyle(text).fontSize).toBe("16px");
			fireEvent.click(text);
			expect(input).toHaveFocus();
			await waitFor(() => expect(getComputedStyle(text).fontSize).toBe("12px"));
			fireEvent.change(input, { target: { value: "Geddis" } });
			fireEvent.blur(input);
			expect(getComputedStyle(text).fontSize).toBe("12px");
			fireEvent.click(view.getByRole("button", { name: "clear contents" }));
			fireEvent.blur(input);
			await waitFor(() => expect(getComputedStyle(text).fontSize).toBe("16px"));
			expect(input).not.toHaveAttribute("variant");
		},
	);

	it.each(["outlined", "filled"] as const)(
		"preserves a real placeholder and floats the %s label",
		(variant) => {
			const view = render(
				<Input.Text
					label="Surname"
					placeholder="Enter surname"
					variant={variant}
				/>,
			);
			expect(view.getByPlaceholderText("Enter surname")).toBeTruthy();
			expect(getComputedStyle(view.getByText("Surname")).fontSize).toBe("12px");
		},
	);

	it.each(["outlined", "filled"] as const)(
		"keeps leading adornments separate from the %s label and forwards focus events",
		(variant) => {
			const onFocus = vi.fn();
			const onBlur = vi.fn();
			const view = render(
				<Input.Text
					label="Place"
					onBlur={onBlur}
					onFocus={onFocus}
					startAdornment={<span>Icon</span>}
					variant={variant}
				/>,
			);
			const input = view.getByRole("textbox");
			const label = view.getByText("Place");
			expect(getComputedStyle(label).fontSize).toBe("12px");
			act(() => input.focus());
			expect(onFocus).toHaveBeenCalledOnce();
			fireEvent.blur(input);
			expect(onBlur).toHaveBeenCalledOnce();
			expect(
				view.getByText("Icon").getBoundingClientRect().right,
			).toBeLessThanOrEqual(input.getBoundingClientRect().left);
		},
	);

	it.each(["outlined", "filled"] as const)(
		"positions the %s floating label without obscuring the text area",
		(variant) => {
			const view = render(
				<div style={{ width: 180 }}>
					<style>
						{
							"*, *::before, *::after { box-sizing: border-box; } :root { --md-sys-color-outline: rgb(100, 100, 100); }"
						}
					</style>
					<Input.Text
						defaultValue="Value"
						label="A long descriptive field label"
						variant={variant}
					/>
				</div>,
			);
			const input = view.getByRole("textbox");
			const label = view
				.getByText("A long descriptive field label")
				.closest("label");
			const control = input.parentElement?.parentElement?.parentElement;
			expect(label).not.toBeNull();
			expect(control).not.toBeNull();
			if (!label || !control) throw new Error("Missing field elements");
			const bounds = control.getBoundingClientRect();
			const labelBounds = label.getBoundingClientRect();
			expect(labelBounds.right).toBeLessThanOrEqual(bounds.right);
			const inputStyle = getComputedStyle(input);
			const textTop =
				input.getBoundingClientRect().top +
				parseCssPixels(inputStyle.paddingTop) +
				(input.clientHeight -
					parseCssPixels(inputStyle.paddingTop) -
					parseCssPixels(inputStyle.paddingBottom) -
					parseCssPixels(inputStyle.lineHeight)) /
					2;
			expect(labelBounds.bottom).toBeLessThanOrEqual(textTop);
			const isOutlined = variant === "outlined";
			// Outlined labels sit on the top border; filled labels stay inside it.
			const isLabelOnTopBorder =
				labelBounds.top < bounds.top && labelBounds.bottom > bounds.top;
			const isLabelInside = labelBounds.top >= bounds.top;
			const anyWidth = expect.any(String);
			expect(isOutlined ? isLabelOnTopBorder : isLabelInside).toBe(true);
			expect({
				after: getComputedStyle(label.parentElement as Element, "::after")
					.borderTopWidth,
				before: getComputedStyle(label.parentElement as Element, "::before")
					.borderTopWidth,
			}).toEqual({
				after: isOutlined ? "1px" : anyWidth,
				before: isOutlined ? "1px" : "0px",
			});
		},
	);

	it.each(["outlined", "filled"] as const)(
		"uses error and disabled colors with %s and prevents readonly or disabled clearing",
		(variant) => {
			const view = render(
				<div>
					<style>{`div { --md-sys-color-error: rgb(180, 0, 0); --md-sys-color-on-surface: rgb(10, 10, 10); --md-sys-color-primary: rgb(0, 0, 180); --md-sys-color-outline: rgb(100, 100, 100); }`}</style>
					<Input.Text
						isClearable={true}
						isError={true}
						label="Name"
						value="Value"
						variant={variant}
					/>
				</div>,
			);
			const input = view.getByRole("textbox");
			act(() => input.focus());
			const text = view.getByText("Name");
			expect(getComputedStyle(text).color).toBe("rgb(180, 0, 0)");
			const control = input.parentElement?.parentElement?.parentElement;
			expect(
				getComputedStyle(control as Element, "::after").borderBottomColor,
			).toBe("rgb(180, 0, 0)");
			view.rerender(
				<div>
					<style>{`div { --md-sys-color-error: rgb(180, 0, 0); --md-sys-color-on-surface: rgb(10, 10, 10); --md-sys-color-primary: rgb(0, 0, 180); --md-sys-color-outline: rgb(100, 100, 100); }`}</style>
					<Input.Text
						disabled={true}
						isClearable={true}
						isError={true}
						label="Name"
						value="Value"
						variant={variant}
					/>
				</div>,
			);
			expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
			expect(getComputedStyle(text).color).not.toBe("rgb(180, 0, 0)");
			view.rerender(
				<Input.Text
					isClearable={true}
					label="Name"
					readOnly={true}
					value="Value"
					variant={variant}
				/>,
			);
			expect(view.queryByRole("button", { name: "clear contents" })).toBeNull();
		},
	);

	it("defaults to an outlined field without changing native date controls", () => {
		const view = render(
			<>
				<Input.Text label="Surname" />
				<Input.Date aria-label="Birth date" />
			</>,
		);
		const input = view.getByRole("textbox");
		const control = input.parentElement?.parentElement?.parentElement;
		expect(control).toBeTruthy();
		expect(getComputedStyle(control as Element).backgroundColor).toBe(
			"rgba(0, 0, 0, 0)",
		);
		expect(view.getByLabelText("Birth date")).toHaveAttribute("type", "date");
	});

	it("preserves left-aligned labels for selects", () => {
		const view = render(
			<Input.Select
				dataList={[{ key: "male", value: "Male" }]}
				label="Sex"
				labelPlacement="left"
				labelWidth={100}
				value="Male"
			/>,
		);
		const label = view.getByText("Sex").getBoundingClientRect();
		const select = view.getByRole("combobox").getBoundingClientRect();
		expect(label.right).toBeLessThanOrEqual(select.left);
	});
});

describe("Material text-field accessibility and states", () => {
	it("allows keyboard clearing without submitting a form and restores input focus", async () => {
		const submit = vi.fn();
		const view = render(
			<form
				onSubmit={(event) => {
					event.preventDefault();
					submit();
				}}
			>
				<Input.Text defaultValue="Geddis" isClearable={true} label="Surname" />
			</form>,
		);
		const input = view.getByRole("textbox");
		act(() => input.focus());
		await userEvent.tab();
		const clear = view.getByRole("button", { name: "clear contents" });
		expect(clear).toHaveFocus();
		expect(clear).toHaveAttribute("type", "button");
		expect(clear.getBoundingClientRect().width).toBeGreaterThanOrEqual(48);
		expect(clear.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
		await userEvent.keyboard("{Enter}");
		expect(input).toHaveValue("");
		expect(input).toHaveFocus();
		expect(submit).not.toHaveBeenCalled();
	});

	it("links feedback and counters while preserving caller descriptions and replacing supporting text", () => {
		const view = render(
			<>
				<span id="external-description">Use the recorded name.</span>
				<Input.Text
					aria-describedby="external-description"
					id="name"
					isShowCounter={true}
					label="Name"
					maxLength={30}
					messages={{ info: "Supporting text" }}
				/>
			</>,
		);
		const input = view.getByRole("textbox");
		expect(input).toHaveAttribute(
			"aria-describedby",
			"external-description name-message name-counter",
		);
		expect(view.getByLabelText("Character count: 0 of 30")).toHaveTextContent(
			"0/30",
		);
		const footerHeight = view
			.getByText("Supporting text")
			.parentElement?.getBoundingClientRect().height;
		view.rerender(
			<>
				<span id="external-description">Use the recorded name.</span>
				<Input.Text
					aria-describedby="external-description"
					id="name"
					isShowCounter={true}
					label="Name"
					maxLength={30}
					messages={{ error: "Enter a name.", info: "Supporting text" }}
				/>
			</>,
		);
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(view.getByRole("alert")).toHaveTextContent("Enter a name.");
		expect(view.queryByText("Supporting text")).toBeNull();
		expect(view.getByRole("img", { name: "Error" })).toBeVisible();
		expect(
			view.getByRole("alert").parentElement?.getBoundingClientRect().height,
		).toBe(footerHeight);
	});

	it("keeps required labeling and native validation consistent and labels readonly values", () => {
		const view = render(<Input.Text isRequired={true} label="Name" />);
		const input = view.getByRole("textbox");
		expect(input).toBeRequired();
		expect(input).toHaveAccessibleName(/Name.*Required/u);
		view.rerender(<Input.Text label="Name" required={true} />);
		expect(input).toBeRequired();
		expect(input).toHaveAccessibleName(/Name.*Required/u);
		// The star is plain text, not a focusable button read as "star".
		expect(view.queryByRole("button", { name: "*" })).toBeNull();
		expect(input).toHaveAccessibleName("Name Required");
		expect(view.getByText("*")).toBeVisible();
		view.rerender(<Input.Text label="Name" readOnly={true} value="Geddis" />);
		expect(input).toHaveAccessibleName("Name (Read only)");
	});

	it("exposes the active suggestion to assistive technology and suppresses readonly suggestions", () => {
		const view = render(
			<Input.Text dataList={{ data: OPTIONS, id: "names" }} label="Name" />,
		);
		const input = view.getByRole("combobox");
		act(() => input.focus());
		fireEvent.keyDown(input, { key: "ArrowDown" });
		const option = view.getByRole("option", { name: "Antrim" });
		expect(input).toHaveAttribute("aria-activedescendant", option.id);
		expect(option).toHaveAttribute("aria-selected", "true");
		expect(input).toHaveAttribute(
			"aria-controls",
			view.getByRole("listbox").id,
		);
		fireEvent.keyDown(input, { key: "Escape" });
		expect(input).not.toHaveAttribute("aria-activedescendant");
		expect(view.queryByRole("listbox")).toBeNull();
		view.rerender(
			<Input.Text
				dataList={{ data: OPTIONS, id: "names" }}
				label="Name"
				readOnly={true}
			/>,
		);
		expect(view.getByRole("textbox")).toHaveAttribute("readonly");
		expect(view.queryByRole("combobox")).toBeNull();
	});

	it.each(["filled", "outlined"] as const)(
		"uses the %s resting, focus, caret and disabled treatments",
		async (variant) => {
			const renderField = (
				isDisabled: boolean,
				messages?: { error: string },
			) => (
				<div>
					<style>{`:root { --font-size-xs: 12px; --md-sys-color-on-surface: rgb(10, 10, 10); --md-sys-color-on-surface-variant: rgb(60, 60, 60); --md-sys-color-outline: rgb(100, 100, 100); --md-sys-color-primary: rgb(0, 0, 180); --md-sys-color-error: rgb(180, 0, 0); --md-sys-color-surface-container-highest: rgb(220, 220, 220); }`}</style>
					<Input.Text
						disabled={isDisabled}
						label="Name"
						messages={messages}
						variant={variant}
					/>
				</div>
			);
			const view = render(renderField(false));
			const input = view.getByRole("textbox");
			const control = input.parentElement?.parentElement?.parentElement;
			if (!control) throw new Error("Missing field control");
			expect(getComputedStyle(control, "::after").borderBottomColor).toBe(
				variant === "filled" ? "rgb(60, 60, 60)" : "rgb(100, 100, 100)",
			);
			expect(getComputedStyle(input).caretColor).toBe("rgb(0, 0, 180)");
			act(() => input.focus());
			await waitFor(() =>
				expect(getComputedStyle(control, "::after").borderBottomWidth).toBe(
					"3px",
				),
			);
			expect(
				getComputedStyle(view.getByText("Name")).transitionDuration,
			).toContain("0.15s");
			view.rerender(renderField(false, { error: "Enter a name." }));
			expect(getComputedStyle(input).caretColor).toBe("rgb(180, 0, 0)");
			view.rerender(renderField(true, { error: "Enter a name." }));
			await waitFor(() => {
				const color = getComputedStyle(control, "::after").borderBottomColor;
				const disabledFill = expect.stringContaining("/ 0.04");
				const anyColor = expect.any(String);
				expect(color).toContain(variant === "filled" ? "/ 0.38" : "/ 0.12");
				expect(getComputedStyle(control).backgroundColor).toEqual(
					variant === "filled" ? disabledFill : anyColor,
				);
			});
			expect(view.queryByRole("alert")).toBeNull();
			expect(getComputedStyle(view.getByText("Enter a name.")).color).toContain(
				"/ 0.38",
			);
		},
	);
});

describe("form submission", () => {
	it("submits the typed value under the field's name", async () => {
		const user = userEvent.setup();
		const { container, getByLabelText } = render(
			<form>
				<Input.Email id="emailAddress" label="Email" name="emailAddress" />
			</form>,
		);
		await user.type(getByLabelText("Email"), "jane@example.com");
		const form = container.querySelector("form");
		if (!form) throw new Error("Missing form");
		expect(new FormData(form).get("emailAddress")).toBe("jane@example.com");
	});
});
