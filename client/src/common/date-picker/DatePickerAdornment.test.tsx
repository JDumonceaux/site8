import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, type JSX, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import DatePickerAdornment from "./DatePickerAdornment";

afterEach(cleanup);

const Fixture = ({
	onSelect = vi.fn(),
	variant,
}: Partial<
	Pick<ComponentProps<typeof DatePickerAdornment>, "onSelect" | "variant">
>): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<DatePickerAdornment
			isOpen={isOpen}
			onOpenChange={setIsOpen}
			onSelect={onSelect}
			value="01/15/2020"
			variant={variant}
		/>
	);
};

const TypedDateFixture = (): JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);
	const [value, setValue] = useState("");
	return (
		<>
			<input
				aria-label="Date"
				onChange={(event) => {
					setValue(event.target.value);
				}}
				value={value}
			/>
			<DatePickerAdornment
				isOpen={isOpen}
				onOpenChange={setIsOpen}
				onSelect={setValue}
				value={value}
			/>
		</>
	);
};

const getTrigger = (): HTMLElement =>
	screen.getByRole("button", { name: "Open date picker" });

describe("DatePickerAdornment", () => {
	it("toggles the picker from the calendar button", async () => {
		const user = userEvent.setup();
		render(<Fixture />);
		expect(getTrigger()).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

		await user.click(getTrigger());
		expect(getTrigger()).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByRole("dialog")).toBeVisible();

		await user.click(getTrigger());
		expect(getTrigger()).toHaveAttribute("aria-expanded", "false");
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("links the button to the picker it controls", async () => {
		render(<Fixture />);
		await userEvent.click(getTrigger());
		const dialog = screen.getByRole("dialog");
		expect(getTrigger()).toHaveAttribute("aria-haspopup", "dialog");
		expect(getTrigger()).toHaveAttribute("aria-controls", dialog.id);
		expect(dialog).toHaveAttribute("aria-labelledby", getTrigger().id);
	});

	it("reports the selected date", async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(<Fixture onSelect={onSelect} />);
		await user.click(getTrigger());
		await user.click(screen.getByRole("button", { name: "January 20, 2020" }));
		expect(onSelect).toHaveBeenCalledExactlyOnceWith("01/20/2020");
	});

	it("keeps focus in the field while a date is typed with the picker open", async () => {
		const user = userEvent.setup();
		render(<TypedDateFixture />);
		await user.click(getTrigger());
		const field = screen.getByRole("textbox", { name: "Date" });
		field.focus();
		await user.keyboard("01/15/2020");
		expect(field).toHaveFocus();
		expect(field).toHaveValue("01/15/2020");
		expect(screen.getByRole("grid", { name: "January 2020" })).toBeVisible();
		expect(
			page.getByRole("gridcell", { selected: true }).element(),
		).toContainElement(
			screen.getByRole("button", { name: "January 15, 2020" }),
		);
	});

	it.each([
		[undefined, false],
		["modal", true],
	] as const)(
		"opens the %s variant with modal %s",
		async (variant, isModal) => {
			render(<Fixture variant={variant} />);
			await userEvent.click(getTrigger());
			expect(screen.getByRole("dialog").matches(":modal")).toBe(isModal);
		},
	);

	it("keeps mouse presses on the button from reaching its container", () => {
		const onMouseDown = vi.fn();
		render(
			// biome-ignore lint/a11y/noStaticElementInteractions: Only observes bubbling.
			<div onMouseDown={onMouseDown} role="presentation">
				<Fixture />
			</div>,
		);
		fireEvent.mouseDown(getTrigger());
		expect(onMouseDown).not.toHaveBeenCalled();
	});
});
