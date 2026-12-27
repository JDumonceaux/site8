import Dialog from "@common/dialog/Dialog";
import { parseCssPixels } from "@lib/utils/parseCssPixels";
import {
	act,
	cleanup,
	fireEvent,
	render,
	waitFor,
} from "@testing-library/react";
import { vi } from "vitest";
import { userEvent as browserUserEvent, page } from "vitest/browser";
import Input from "../../Input";
import InputBase from "./InputBase";

afterEach(cleanup);

const OPTIONS = [{ key: "1", value: "Antrim" }];

const renderRequiredSelect = (value: string) => (
	<Input.Select
		dataList={[{ key: 1, value: "Male" }]}
		isRequired={true}
		label="Sex"
		onChange={() => {}}
		placeholder="Choose a sex"
		value={value}
	/>
);

describe("select-field variants", () => {
	const dataList = [
		{ display: "Male", key: 0, value: 0 },
		{ display: "Female", key: 1, value: 1 },
	];

	it("dismisses the native picker before its parent dialog on Escape", async () => {
		const onOpenChange = vi.fn();
		const view = render(
			<Dialog isOpen={true} label="Select filter" onOpenChange={onOpenChange}>
				<Input.Select
					dataList={dataList}
					label="Sex"
					onChange={vi.fn()}
					value={0}
				/>
			</Dialog>,
		);
		const select = view.getByRole("combobox", { name: "Sex" });
		await act(async () => {
			await page.getByRole("combobox", { name: "Sex" }).click();
		});
		expect(select.matches(":open")).toBe(true);
		await act(async () => {
			await browserUserEvent.keyboard("{Escape}");
		});
		await waitFor(() => expect(select.matches(":open")).toBe(false));
		expect(onOpenChange).not.toHaveBeenCalled();
		expect(select).toHaveFocus();
		await act(async () => {
			await browserUserEvent.keyboard("{Escape}");
		});
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it.each(["outlined", "filled"] as const)(
		"keeps the %s label clear of a visible empty-value option",
		(variant) => {
			const view = render(
				<Input.Select
					dataList={[
						{ display: "(No filter)", key: "none", value: "" },
						{ display: "Saved filter", key: "saved", value: "1" },
					]}
					label="Filter"
					onChange={vi.fn()}
					value=""
					variant={variant}
				/>,
			);
			const select = view.getByRole("combobox", { name: "Filter" });
			const label = view.getByText("Filter");
			expect(select).toHaveDisplayValue("(No filter)");
			expect(getComputedStyle(label).fontSize).toBe("12px");
			const style = getComputedStyle(select);
			const textTop =
				select.getBoundingClientRect().top +
				parseCssPixels(style.paddingTop) +
				(select.clientHeight -
					parseCssPixels(style.paddingTop) -
					parseCssPixels(style.paddingBottom) -
					parseCssPixels(style.lineHeight)) /
					2;
			expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(textTop);
		},
	);

	it.each(["light", "dark"] as const)(
		"uses Material surface and selection colors in the %s dropdown",
		(colorScheme) => {
			const view = render(
				<div className="select-theme-test" style={{ colorScheme }}>
					<style>{`
						.select-theme-test {
							--md-sys-color-surface-container-low: light-dark(rgb(240, 248, 242), rgb(25, 34, 29));
							--md-sys-color-on-surface: light-dark(rgb(20, 30, 25), rgb(220, 230, 225));
							--md-sys-color-secondary-container: light-dark(rgb(200, 230, 210), rgb(45, 70, 55));
							--md-sys-color-on-secondary-container: light-dark(rgb(20, 45, 30), rgb(205, 235, 215));
						}
					`}</style>
					<Input.Select
						dataList={dataList}
						label="Sex"
						onChange={vi.fn()}
						value={0}
					/>
				</div>,
			);
			const select = view.getByRole("combobox");
			const selected = view.getByRole("option", { name: "Male" });
			const unselected = view.getByRole("option", { name: "Female" });
			expect(getComputedStyle(unselected).backgroundColor).toBe(
				colorScheme === "light" ? "rgb(240, 248, 242)" : "rgb(25, 34, 29)",
			);
			expect(getComputedStyle(selected).backgroundColor).toBe(
				colorScheme === "light" ? "rgb(200, 230, 210)" : "rgb(45, 70, 55)",
			);
			expect(getComputedStyle(selected).color).toBe(
				colorScheme === "light" ? "rgb(20, 45, 30)" : "rgb(205, 235, 215)",
			);
			expect(getComputedStyle(select, "::picker(select)").backgroundColor).toBe(
				getComputedStyle(unselected).backgroundColor,
			);
		},
	);

	it.each(["outlined", "filled"] as const)(
		"floats the %s label for focus, zero-valued selection, and placeholder",
		async (variant) => {
			const onChange = vi.fn();
			const view = render(
				<Input.Select
					dataList={dataList}
					isShowBlankOption={true}
					label="Sex"
					onChange={onChange}
					value=""
					variant={variant}
				/>,
			);
			const select = view.getByRole("combobox");
			const label = view.getByText("Sex");
			expect(getComputedStyle(label).fontSize).toBe("16px");
			fireEvent.click(label);
			expect(select).toHaveFocus();
			await waitFor(() =>
				expect(getComputedStyle(label).fontSize).toBe("12px"),
			);
			fireEvent.change(select, { target: { value: "0" } });
			expect(onChange).toHaveBeenCalledOnce();
			view.rerender(
				<Input.Select
					dataList={dataList}
					label="Sex"
					value={0}
					variant={variant}
				/>,
			);
			act(() => select.blur());
			expect(select).toHaveValue("0");
			expect(getComputedStyle(label).fontSize).toBe("12px");
			view.rerender(
				<Input.Select
					dataList={dataList}
					label="Sex"
					placeholder="Choose a sex"
					value=""
					variant={variant}
				/>,
			);
			expect(getComputedStyle(label).fontSize).toBe("12px");
			expect(select).toHaveValue("");
			expect(select).toHaveDisplayValue("Choose a sex");
			expect(select).not.toHaveAttribute("variant");
		},
	);

	it("does not count the placeholder as a choice in a required select", () => {
		const view = render(renderRequiredSelect(""));
		const select = view.getByRole("combobox");
		expect(select).toBeInvalid();
		view.rerender(renderRequiredSelect("Male"));
		expect(select).toBeValid();
	});

	it.each([
		["outlined", "top"],
		["filled", "top"],
		["outlined", "left"],
		["filled", "left"],
	] as const)(
		"matches text-field indicators for %s with a %s label",
		async (variant, labelPlacement) => {
			const renderSelect = (isDisabled: boolean, isInvalid: boolean) => (
				<div>
					<style>{`div { --md-sys-color-error: rgb(180, 0, 0); --md-sys-color-on-surface: rgb(10, 10, 10); --md-sys-color-primary: rgb(0, 0, 180); --md-sys-color-outline: rgb(100, 100, 100); --md-sys-color-surface-container-highest: rgb(220, 220, 220); }`}</style>
					<Input.Select
						aria-invalid={isInvalid}
						dataList={dataList}
						disabled={isDisabled}
						label="Sex"
						labelPlacement={labelPlacement}
						labelWidth={100}
						value={0}
						variant={variant}
					/>
				</div>
			);
			const view = render(renderSelect(false, false));
			const select = view.getByRole("combobox");
			const control = select.parentElement?.parentElement?.parentElement;
			if (!control) throw new Error("Missing select field control");
			expect(select.getBoundingClientRect().height).toBe(56);
			expect(getComputedStyle(control).backgroundColor).toBe(
				variant === "filled" ? "rgb(220, 220, 220)" : "rgba(0, 0, 0, 0)",
			);
			expect(getComputedStyle(control, "::after").borderLeftWidth).toBe(
				variant === "outlined" ? "1px" : "0px",
			);
			act(() => select.focus());
			await waitFor(() => {
				expect(getComputedStyle(control, "::after").borderBottomWidth).toBe(
					"3px",
				);
				expect(getComputedStyle(control, "::after").borderBottomColor).toBe(
					"rgb(0, 0, 180)",
				);
			});
			view.rerender(renderSelect(false, true));
			await waitFor(() =>
				expect(getComputedStyle(control, "::after").borderBottomColor).toBe(
					"rgb(180, 0, 0)",
				),
			);
			view.rerender(renderSelect(true, true));
			expect(select).toBeDisabled();
			await waitFor(() =>
				expect(getComputedStyle(control, "::after").borderBottomWidth).toBe(
					"1px",
				),
			);
			expect(getComputedStyle(control, "::after").borderBottomColor).not.toBe(
				"rgb(180, 0, 0)",
			);
			const label = view.getByText("Sex").getBoundingClientRect();
			const style = getComputedStyle(select);
			const textTop =
				select.getBoundingClientRect().top +
				parseCssPixels(style.paddingTop) +
				(select.clientHeight -
					parseCssPixels(style.paddingTop) -
					parseCssPixels(style.paddingBottom) -
					parseCssPixels(style.lineHeight)) /
					2;
			// Left labels sit beside the select; top labels sit above its text.
			const isLabelPlaced =
				labelPlacement === "left"
					? label.right <= select.getBoundingClientRect().left
					: label.bottom <= textTop;
			expect(isLabelPlaced).toBe(true);
		},
	);
});

describe("InputBase dropdown dimensions", () => {
	for (const optionCount of [10, 11]) {
		it(`only scrolls when ${optionCount} suggestions exceed ten visible rows`, () => {
			const view = render(
				<div style={{ boxSizing: "border-box", width: 320 }}>
					<style>{"*, *::before, *::after { box-sizing: border-box; }"}</style>
					<InputBase
						dataList={{
							data: Array.from({ length: optionCount }, (_, index) => ({
								key: String(index),
								value: `Place ${String(index)}`,
							})),
							id: "places",
						}}
						label="Place"
						type="text"
					/>
				</div>,
			);
			act(() => {
				view.getByRole("combobox").focus();
			});
			const list = view.getByRole("listbox");
			expect(list.scrollHeight > list.clientHeight).toBe(optionCount > 10);
			list.scrollTop = 100;
			expect(list.scrollTop > 0).toBe(optionCount > 10);
		});
	}

	for (const variant of ["outlined", "filled"] as const) {
		it(`matches the ${variant} input wrapper when suggestions arrive after focus`, async () => {
			const view = render(
				<div style={{ width: 320 }}>
					<InputBase
						dataList={{ data: OPTIONS, id: "places" }}
						endAdornment={<button type="button">Open</button>}
						id="place"
						label="Place"
						type="text"
						variant={variant}
					/>
				</div>,
			);
			const input = view.getByRole("combobox");
			act(() => {
				input.focus();
			});
			view.rerender(
				<div style={{ width: 320 }}>
					<InputBase
						dataList={{ data: [], id: "places" }}
						endAdornment={<button type="button">Open</button>}
						id="place"
						label="Place"
						type="text"
						variant={variant}
					/>
				</div>,
			);
			view.rerender(
				<div style={{ width: 320 }}>
					<InputBase
						dataList={{ data: OPTIONS, id: "places" }}
						endAdornment={<button type="button">Open</button>}
						id="place"
						label="Place"
						type="text"
						variant={variant}
					/>
				</div>,
			);

			await waitFor(() => {
				const list = view.getByRole("listbox").getBoundingClientRect();
				const wrapper =
					input.parentElement?.parentElement?.getBoundingClientRect();
				expect(wrapper).toBeDefined();
				expect(list.width).toBeCloseTo(wrapper?.width ?? 0, 1);
				expect(list.left).toBeCloseTo(wrapper?.left ?? 0, 1);
			});
		});
	}

	it.each([
		["below", 20],
		["above", window.innerHeight - 70],
	])(
		"shows suggestions %s the field outside a clipping container",
		(side, top) => {
			const view = render(
				<div
					style={{
						height: 60,
						left: 20,
						overflow: "auto",
						position: "fixed",
						top,
						width: 320,
					}}
				>
					<InputBase
						dataList={{ data: OPTIONS, id: "places" }}
						label="Place"
						type="text"
					/>
				</div>,
			);
			const input = view.getByRole("combobox");
			act(() => {
				input.focus();
			});
			const list = view.getByRole("listbox");
			const bounds = list.getBoundingClientRect();
			const field = input.getBoundingClientRect();
			const gapFromField =
				side === "below"
					? bounds.top - field.bottom
					: field.top - bounds.bottom;
			expect(gapFromField).toBeGreaterThanOrEqual(0);
			expect(
				list.contains(
					document.elementFromPoint(
						bounds.left + bounds.width / 2,
						bounds.top + bounds.height / 2,
					),
				),
			).toBe(true);
		},
	);

	it("tracks wrapper resizing without a window resize and preserves keyboard selection", async () => {
		const view = render(
			<div data-testid="container" style={{ width: 320 }}>
				<InputBase
					dataList={{ data: OPTIONS, id: "places" }}
					endAdornment={<button type="button">Open</button>}
					label="Place"
					type="text"
				/>
			</div>,
		);
		const input = view.getByRole("combobox");
		act(() => {
			input.focus();
		});
		view.getByTestId("container").style.width = "480px";

		await waitFor(() => {
			const list = view.getByRole("listbox").getBoundingClientRect();
			const wrapper =
				input.parentElement?.parentElement?.getBoundingClientRect();
			expect(wrapper?.width).toBeGreaterThan(400);
			expect(list.width).toBeCloseTo(wrapper?.width ?? 0, 1);
			expect(list.left).toBeCloseTo(wrapper?.left ?? 0, 1);
		});
		fireEvent.keyDown(input, { key: "ArrowDown" });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(input).toHaveValue("Antrim");
		expect(view.queryByRole("listbox")).toBeNull();
	});
});
