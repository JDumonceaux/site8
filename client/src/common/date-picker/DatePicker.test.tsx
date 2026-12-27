import {
	cleanup,
	fireEvent,
	render,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { format } from "date-fns";
import { useRef, useState } from "react";
import { vi } from "vitest";
import { userEvent as browserUser, page } from "vitest/browser";
import DatePicker from "./DatePicker";
import "@styles/theme.css";

afterEach(cleanup);

const PROPERTIES = {
	isOpen: true,
	onOpenChange: vi.fn(),
	onSelect: vi.fn(),
	value: "01/15/2020",
};

const Fixture = ({ isOpen, width }: { isOpen: boolean; width: string }) => {
	const anchorRef = useRef<HTMLDivElement>(null);
	return (
		<div
			ref={anchorRef}
			style={{
				marginLeft: width === "100px" ? 0 : "calc(100vw - 66px)",
				width,
			}}
		>
			<DatePicker {...PROPERTIES} anchorRef={anchorRef} isOpen={isOpen} />
		</div>
	);
};

const Positioned = ({ top }: { top: number }) => {
	const anchorRef = useRef<HTMLDivElement>(null);
	return (
		<div
			data-testid="anchor"
			ref={anchorRef}
			style={{ height: 40, left: 340, position: "fixed", top, width: 40 }}
		>
			<DatePicker {...PROPERTIES} anchorRef={anchorRef} />
		</div>
	);
};

const ModalFixture = () => {
	const anchorRef = useRef<HTMLDivElement>(null);
	const [isOpen, setIsOpen] = useState(false);
	return (
		<>
			<button onClick={() => setIsOpen(true)} type="button">
				Open
			</button>
			<div ref={anchorRef}>
				<DatePicker
					{...PROPERTIES}
					anchorRef={anchorRef}
					isOpen={isOpen}
					onOpenChange={setIsOpen}
					variant="modal"
				/>
			</div>
			<button type="button">Outside</button>
		</>
	);
};

describe("DatePicker modal focus", () => {
	it("moves focus to the selected date, keeps Tab inside, and restores focus on close", async () => {
		const user = userEvent.setup();
		const view = render(<ModalFixture />);
		const trigger = view.getByRole("button", { name: "Open" });
		const outside = view.getByRole("button", { name: "Outside" });
		await user.click(trigger);
		expect(view.getByRole("dialog").matches(":modal")).toBe(true);
		expect(
			view.getByRole("button", { name: "January 15, 2020" }),
		).toHaveFocus();

		outside.focus();
		expect(outside).not.toHaveFocus();
		view.getByRole("button", { name: "OK" }).focus();
		await browserUser.keyboard("{Tab}");
		expect(outside).not.toHaveFocus();
		expect(trigger).not.toHaveFocus();

		await browserUser.keyboard("{Escape}");
		expect(view.queryByRole("dialog")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it.each(["OK", "Cancel"])("restores focus after %s", async (name) => {
		const user = userEvent.setup();
		const view = render(<ModalFixture />);
		const trigger = view.getByRole("button", { name: "Open" });
		await user.click(trigger);
		await user.click(view.getByRole("button", { name }));
		expect(view.queryByRole("dialog")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it("closes on a backdrop click but not on a click in the panel padding", () => {
		const view = render(<ModalFixture />);
		fireEvent.click(view.getByRole("button", { name: "Open" }));
		const picker = view.getByRole("dialog");
		const bounds = picker.getBoundingClientRect();
		fireEvent.mouseDown(picker, {
			clientX: bounds.left + 4,
			clientY: bounds.top + 40,
		});
		expect(picker).toBeInTheDocument();
		fireEvent.mouseDown(picker, {
			clientX: bounds.left - 4,
			clientY: bounds.top + 40,
		});
		expect(picker).not.toBeInTheDocument();
	});
});

describe("DatePicker modal draft", () => {
	it.each(["Cancel", "Escape"])(
		"discards the draft date and month after %s",
		async (dismissal) => {
			const user = userEvent.setup();
			PROPERTIES.onSelect.mockClear();
			const view = render(<ModalFixture />);
			const trigger = view.getByRole("button", { name: "Open" });
			await user.click(trigger);
			await user.click(view.getByRole("button", { name: "Next month" }));
			await user.click(view.getByRole("button", { name: "February 20, 2020" }));
			if (dismissal === "Cancel") {
				await user.click(view.getByRole("button", { name: "Cancel" }));
			} else {
				await user.keyboard("{Escape}");
			}
			expect(PROPERTIES.onSelect).not.toHaveBeenCalled();

			await user.click(trigger);
			const savedDate = view.getByRole("button", { name: "January 15, 2020" });
			expect(
				page.getByRole("gridcell", { selected: true }).element(),
			).toContainElement(savedDate);
			expect(savedDate).toHaveFocus();
			await user.click(view.getByRole("button", { name: "OK" }));
			expect(PROPERTIES.onSelect).toHaveBeenCalledExactlyOnceWith("01/15/2020");
		},
	);
});

describe("DatePicker calendar", () => {
	it("jumps to a year and keeps the month", async () => {
		const view = render(<DatePicker {...PROPERTIES} value="02/29/2020" />);
		const year = view.getByRole("combobox", { name: "Year" });
		expect(year).toHaveValue("2020");
		await userEvent.selectOptions(year, "1890");
		expect(view.getByRole("grid", { name: "February 1890" })).toBeVisible();
	});

	it("offers the year shown even when it is outside the usual range", () => {
		const view = render(<DatePicker {...PROPERTIES} value="05/01/1066" />);
		expect(view.getByRole("combobox", { name: "Year" })).toHaveValue("1066");
	});

	it("has one tab stop, which follows the month shown", async () => {
		const view = render(<DatePicker {...PROPERTIES} />);
		const getTabStops = () =>
			within(view.getByRole("grid"))
				.getAllByRole("button")
				.filter(({ tabIndex }) => tabIndex === 0)
				.map((day) => day.getAttribute("aria-label"));
		expect(getTabStops()).toEqual(["January 15, 2020"]);
		await userEvent.click(view.getByRole("button", { name: "Next month" }));
		expect(getTabStops()).toEqual(["February 1, 2020"]);
	});

	it.each([
		["{ArrowLeft}", "January 30, 2020"],
		["{ArrowRight}", "February 1, 2020"],
		["{ArrowUp}", "January 24, 2020"],
		["{ArrowDown}", "February 7, 2020"],
		["{Home}", "January 26, 2020"],
		["{End}", "February 1, 2020"],
		["{PageUp}", "December 31, 2019"],
		["{PageDown}", "February 29, 2020"],
		["{Shift>}{PageUp}{/Shift}", "January 31, 2019"],
		["{Shift>}{PageDown}{/Shift}", "January 31, 2021"],
	])("moves focus by date with %s", async (keys, expected) => {
		const view = render(<DatePicker {...PROPERTIES} value="01/31/2020" />);
		await userEvent.keyboard(keys);
		const day = view.getByRole("button", { name: expected });
		expect(day).toHaveFocus();
		expect(day).toHaveAttribute("tabindex", "0");
	});

	it("keeps moving past the last week shown", async () => {
		const view = render(<DatePicker {...PROPERTIES} />);
		await userEvent.keyboard("{ArrowDown>6/}");
		expect(
			view.getByRole("button", { name: "February 26, 2020" }),
		).toHaveFocus();
	});

	it("describes the grid and marks the selected day and today", () => {
		const today = new Date();
		const view = render(
			<DatePicker {...PROPERTIES} value={format(today, "MM/dd/yyyy")} />,
		);
		expect(view.getAllByRole("row")).toHaveLength(7);
		expect(view.getByRole("columnheader", { name: "Sunday" })).toBeVisible();
		const day = view.getByRole("button", {
			name: format(today, "MMMM d, yyyy"),
		});
		expect(day).toHaveAttribute("aria-current", "date");
		expect(
			page.getByRole("gridcell", { selected: true }).element(),
		).toContainElement(day);
	});

	it("does not take a two-digit year as a date", () => {
		const onSelect = vi.fn();
		const view = render(
			<DatePicker
				{...PROPERTIES}
				onSelect={onSelect}
				value=""
				variant="input"
			/>,
		);
		const input = view.getByRole("textbox", { name: "Date" });
		fireEvent.change(input, { target: { value: "1/2/90" } });
		fireEvent.blur(input);
		expect(input).toHaveAttribute("aria-invalid", "true");
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("keeps focus on a day of the next month that is clicked", async () => {
		const view = render(<DatePicker {...PROPERTIES} variant="modal" />);
		await userEvent.click(
			view.getByRole("button", { name: "February 8, 2020" }),
		);
		expect(view.getByRole("grid", { name: "February 2020" })).toBeVisible();
		expect(
			view.getByRole("button", { name: "February 8, 2020" }),
		).toHaveFocus();
	});
});

describe("DatePicker synchronization", () => {
	it("opens without a navigation tooltip", async () => {
		const view = render(<DatePicker {...PROPERTIES} variant="modal" />);
		expect(
			view.getByRole("button", { name: "January 15, 2020" }),
		).toHaveFocus();
		await expect(
			view.findByRole("tooltip", undefined, { timeout: 200 }),
		).rejects.toThrow("Unable to find role");
	});

	it.each(["Previous month", "Next month"])(
		"keeps the %s tooltip inside the dialog",
		async (name) => {
			const view = render(<DatePicker {...PROPERTIES} variant="modal" />);
			await userEvent.hover(view.getByRole("button", { name }));
			const tooltip = await view.findByRole("tooltip", { name });
			const content = tooltip.closest("[data-radix-popper-content-wrapper]");
			await waitFor(() => {
				const bounds = content?.getBoundingClientRect();
				const panel = view.getByRole("dialog").getBoundingClientRect();
				expect(bounds?.left).toBeGreaterThanOrEqual(panel.left);
				expect(bounds?.right).toBeLessThanOrEqual(panel.right);
			});
		},
	);

	it("shows navigation tooltips inside the top-layer calendar without blocking navigation", async () => {
		const user = userEvent.setup();
		const view = render(<DatePicker {...PROPERTIES} />);
		const picker = view.getByRole("dialog");
		await user.hover(view.getByRole("button", { name: "Next month" }));
		const tooltip = await view.findByRole("tooltip", { name: "Next month" });
		expect(picker).toContainElement(tooltip);
		const content = tooltip.closest(
			"[data-radix-popper-content-wrapper]",
		)?.firstElementChild;
		if (!(content instanceof HTMLElement)) {
			throw new Error("Missing calendar tooltip content");
		}
		await waitFor(() => {
			const bounds = content.getBoundingClientRect();
			expect(
				content.contains(
					document.elementFromPoint(
						bounds.left + bounds.width / 2,
						bounds.top + bounds.height / 2,
					),
				),
			).toBe(true);
		});
		await user.click(view.getByRole("button", { name: "Next month" }));
		expect(view.getByRole("grid", { name: "February 2020" })).toBeVisible();
	});

	it("fits a narrow viewport without clipping or horizontal calendar overflow", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(320, 640);
			const view = render(<Fixture isOpen={true} width="50px" />);
			const picker = view.getByRole("dialog");
			await waitFor(() => {
				const bounds = picker.getBoundingClientRect();
				expect(picker.matches(":popover-open")).toBe(true);
				expect(bounds.left).toBeGreaterThanOrEqual(16);
				expect(bounds.right).toBeLessThanOrEqual(window.innerWidth - 16);
				expect(bounds.bottom).toBeLessThanOrEqual(window.innerHeight - 16);
				expect(picker.scrollWidth).toBeLessThanOrEqual(picker.clientWidth);
			});
			view.unmount();
		} finally {
			await page.viewport(width, height);
		}
	});

	it("opens below its anchor, and above it near the bottom edge", () => {
		const view = render(<Positioned top={20} />);
		const picker = view.getByRole("dialog");
		const anchor = view.getByTestId("anchor");
		expect(picker.getBoundingClientRect().top).toBeCloseTo(
			anchor.getBoundingClientRect().bottom + 8,
			0,
		);
		expect(picker.getBoundingClientRect().right).toBeCloseTo(
			anchor.getBoundingClientRect().right,
			0,
		);
		view.unmount();

		const lower = render(<Positioned top={window.innerHeight - 60} />);
		expect(
			lower.getByRole("dialog").getBoundingClientRect().bottom,
		).toBeCloseTo(
			lower.getByTestId("anchor").getBoundingClientRect().top - 8,
			0,
		);
	});

	it("preserves navigation until the selected value changes and retains the month for invalid values", () => {
		const view = render(<DatePicker {...PROPERTIES} />);
		fireEvent.click(view.getByRole("button", { name: "Next month" }));
		expect(view.getByRole("grid", { name: "February 2020" })).toBeVisible();
		view.rerender(<DatePicker {...PROPERTIES} />);
		expect(view.getByRole("grid", { name: "February 2020" })).toBeVisible();
		view.rerender(<DatePicker {...PROPERTIES} value="03/10/2021" />);
		expect(view.getByRole("grid", { name: "March 2021" })).toBeVisible();
		view.rerender(<DatePicker {...PROPERTIES} value="invalid" />);
		expect(view.getByRole("grid", { name: "March 2021" })).toBeVisible();
	});

	it("selects a date and supports Escape and outside-click dismissal", () => {
		const onSelect = vi.fn();
		const onOpenChange = vi.fn();
		const view = render(
			<DatePicker
				{...PROPERTIES}
				onOpenChange={onOpenChange}
				onSelect={onSelect}
			/>,
		);
		fireEvent.click(view.getByRole("button", { name: "January 16, 2020" }));
		expect(onSelect).toHaveBeenCalledWith("01/16/2020");
		expect(onOpenChange).toHaveBeenCalledWith(false);
		onOpenChange.mockClear();
		fireEvent.keyDown(document, { key: "Escape" });
		expect(onOpenChange).toHaveBeenCalledWith(false);
		onOpenChange.mockClear();
		fireEvent.mouseDown(document.body);
		expect(onOpenChange).toHaveBeenCalledWith(false);
		view.rerender(
			<DatePicker {...PROPERTIES} isOpen={false} onOpenChange={onOpenChange} />,
		);
		onOpenChange.mockClear();
		fireEvent.keyDown(document, { key: "Escape" });
		expect(onOpenChange).not.toHaveBeenCalled();
	});

	it("supports anchor resize and initializes on reopening", async () => {
		const view = render(<Fixture isOpen={true} width="100px" />);
		expect(view.getByRole("dialog")).toHaveStyle({ transform: "none" });
		view.rerender(<Fixture isOpen={true} width="50px" />);
		await waitFor(() => {
			expect(view.getByRole("dialog")).toHaveAttribute("open");
		});
		view.rerender(<Fixture isOpen={false} width="100px" />);
		view.rerender(<Fixture isOpen={true} width="100px" />);
		await waitFor(() => {
			expect(view.getByRole("dialog")).toHaveStyle({ transform: "none" });
		});
	});

	it("creates a pending selection in modal mode until OK is pressed", () => {
		const onSelect = vi.fn();
		const onOpenChange = vi.fn();
		const view = render(
			<DatePicker
				{...PROPERTIES}
				onOpenChange={onOpenChange}
				onSelect={onSelect}
				variant="modal"
			/>,
		);

		fireEvent.click(view.getByRole("button", { name: "January 16, 2020" }));
		expect(onSelect).not.toHaveBeenCalled();
		fireEvent.click(view.getByRole("button", { name: "OK" }));
		expect(onSelect).toHaveBeenCalledWith("01/16/2020");
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it("renders the date-input variant and commits valid entered dates", () => {
		const onSelect = vi.fn();
		const view = render(
			<DatePicker
				{...PROPERTIES}
				isOpen={false}
				onSelect={onSelect}
				value=""
				variant="input"
			/>,
		);
		const input = view.getByRole("textbox", { name: "Date" });
		fireEvent.change(input, { target: { value: "03/10/2021" } });
		fireEvent.keyDown(input, { key: "Enter" });
		expect(onSelect).toHaveBeenCalledWith("03/10/2021");
	});
});

it.each([
	["docked", false],
	["modal", true],
] as const)("dims the page behind the %s picker: %s", (variant, isDimmed) => {
	const view = render(<DatePicker {...PROPERTIES} variant={variant} />);
	const { backgroundColor } = getComputedStyle(
		view.getByRole("dialog"),
		"::backdrop",
	);
	expect(backgroundColor !== "rgba(0, 0, 0, 0)").toBe(isDimmed);
});
