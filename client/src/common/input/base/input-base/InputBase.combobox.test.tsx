import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Input from "../../Input";
import "@styles/theme.css";

afterEach(cleanup);

const OPTIONS = [
	{ detail: "Ulster", key: "1", value: "Antrim" },
	{ displayValue: "Co. Cork", key: "2", value: "Cork" },
	{ key: "3", value: "Derry" },
];

const renderCombobox = (
	props: Partial<ComponentProps<typeof Input.Text>> = {},
) => {
	const onChange = vi.fn(
		(event: React.ChangeEvent<HTMLInputElement>) => event.target.value,
	);
	const onSelect = vi.fn();
	render(
		<Input.Text
			dataList={{ data: OPTIONS, id: "counties", onSelect }}
			label="County"
			onChange={onChange}
			{...props}
		/>,
	);
	return { input: screen.getByRole("combobox"), onChange, onSelect };
};

const getActiveOption = (): null | string | undefined =>
	screen.queryByRole("option", { selected: true })?.textContent;

describe("InputBase suggestions", () => {
	it("opens on focus, shows details and closes on blur", async () => {
		const user = userEvent.setup();
		const { input } = renderCombobox();
		expect(input).toHaveAttribute("aria-expanded", "false");
		await user.click(input);
		expect(input).toHaveAttribute("aria-expanded", "true");
		expect(
			screen.getByRole("listbox", { name: "County suggestions" }),
		).toBeVisible();
		expect(
			screen.getAllByRole("option").map(({ textContent }) => textContent),
		).toEqual(["AntrimUlster", "Co. Cork", "Derry"]);
		await user.tab();
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("wraps the active option in both directions", async () => {
		const user = userEvent.setup();
		const { input } = renderCombobox();
		await user.click(input);
		await user.keyboard("{ArrowUp}");
		expect(getActiveOption()).toBe("Derry");
		await user.keyboard("{ArrowDown}");
		expect(getActiveOption()).toBe("AntrimUlster");
		await user.keyboard("{ArrowUp}");
		expect(getActiveOption()).toBe("Derry");
	});

	it("selects the active option with Enter without submitting a form", async () => {
		const user = userEvent.setup();
		const { input, onChange, onSelect } = renderCombobox();
		await user.click(input);
		await user.keyboard("{ArrowDown}{ArrowDown}");
		const isDefaultAllowed = fireEvent.keyDown(input, { key: "Enter" });
		expect(isDefaultAllowed).toBe(false);
		expect(input).toHaveValue("Cork");
		expect(onChange).toHaveLastReturnedWith("Cork");
		expect(onSelect).toHaveBeenCalledExactlyOnceWith(OPTIONS[1]);
		expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
	});

	it("leaves Enter alone when no option is active", async () => {
		const { input, onSelect } = renderCombobox();
		await userEvent.click(input);
		expect(fireEvent.keyDown(input, { key: "Enter" })).toBe(true);
		expect(onSelect).not.toHaveBeenCalled();
	});

	it("filters while typing and reports when nothing matches", async () => {
		const user = userEvent.setup();
		const { input } = renderCombobox();
		await user.type(input, "RR");
		expect(screen.getByRole("option")).toHaveTextContent("Derry");
		await user.type(input, "x");
		expect(screen.getByRole("option", { name: "No matches" })).toHaveAttribute(
			"aria-disabled",
			"true",
		);
		await user.keyboard("{ArrowDown}");
		expect(getActiveOption()).toBeUndefined();
		await user.keyboard("{ArrowUp}");
		expect(getActiveOption()).toBeUndefined();
	});

	it("draws only the first matches of a long list and says how to see the rest", async () => {
		const user = userEvent.setup();
		const data = Array.from({ length: 150 }, (_, index) => ({
			key: String(index),
			value: `Place ${String(index)}`,
		}));
		const { input } = renderCombobox({ dataList: { data, id: "places" } });
		await user.click(input);
		expect(screen.getAllByRole("option", { name: /^Place/u })).toHaveLength(
			100,
		);
		expect(
			screen.getByRole("option", { name: /keep typing/iu }),
		).toHaveAttribute("aria-disabled", "true");
		await user.keyboard("{ArrowUp}");
		expect(getActiveOption()).toBe("Place 99");
		await user.type(input, "Place 149");
		expect(screen.getByRole("option")).toHaveTextContent("Place 149");
	});

	it("selects by mouse and keeps focus in the field", async () => {
		const user = userEvent.setup();
		const { input, onSelect } = renderCombobox();
		await user.click(input);
		const option = screen.getByRole("option", { name: "Derry" });
		await user.hover(option);
		expect(option).toHaveAttribute("aria-selected", "true");
		await user.unhover(option);
		expect(option).toHaveAttribute("aria-selected", "false");
		await user.click(option);
		expect(input).toHaveValue("Derry");
		expect(input).toHaveFocus();
		expect(onSelect).toHaveBeenCalledExactlyOnceWith(OPTIONS[2]);
	});

	it.each([
		["Enter", 1],
		[" ", 1],
		["a", 0],
	])("handles %j on an option", async (key, calls) => {
		const { input, onSelect } = renderCombobox();
		await userEvent.click(input);
		fireEvent.keyDown(screen.getByRole("option", { name: "Derry" }), { key });
		expect(onSelect).toHaveBeenCalledTimes(calls);
	});

	it("keeps the first Escape to itself and lets the next one through", async () => {
		const { input } = renderCombobox();
		const onKeyDown = vi.fn();
		document.body.addEventListener("keydown", onKeyDown);
		try {
			await userEvent.click(input);
			fireEvent.keyDown(input, { key: "Escape" });
			expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
			expect(onKeyDown).not.toHaveBeenCalled();
			fireEvent.keyDown(input, { key: "Escape" });
			expect(onKeyDown).toHaveBeenCalledOnce();
		} finally {
			document.body.removeEventListener("keydown", onKeyDown);
		}
	});

	it("calls the caller's focus, key and blur handlers", async () => {
		const user = userEvent.setup();
		const handlers = { onBlur: vi.fn(), onFocus: vi.fn(), onKeyDown: vi.fn() };
		const { input } = renderCombobox(handlers);
		await user.click(input);
		await user.keyboard("{ArrowDown}");
		await user.tab();
		expect(handlers.onFocus).toHaveBeenCalledOnce();
		expect(handlers.onKeyDown).toHaveBeenCalled();
		expect(handlers.onBlur).toHaveBeenCalledOnce();
	});
});

it("outlines the option chosen with the arrow keys", async () => {
	const { input } = renderCombobox();
	await userEvent.click(input);
	await userEvent.keyboard("{ArrowDown}");
	const active = screen.getByRole("option", { selected: true });

	expect(input).toHaveAttribute("aria-activedescendant", active.id);
	expect(getComputedStyle(active).outlineStyle).toBe("solid");
});

describe("InputBase values", () => {
	it("drops characters that are not allowed", async () => {
		const onChange = vi.fn(
			(event: React.ChangeEvent<HTMLInputElement>) => event.target.value,
		);
		render(
			<Input.Text allowedCharacters={/\d/u} label="Year" onChange={onChange} />,
		);
		const input = screen.getByRole("textbox", { name: "Year" });
		await userEvent.type(input, "1a9b");
		expect(input).toHaveValue("19");
		expect(onChange).toHaveLastReturnedWith("19");
	});

	it("starts from the default value and forwards the ref", () => {
		const inputRef = createRef<HTMLInputElement>();
		render(<Input.Text defaultValue="Jane" inputRef={inputRef} label="Name" />);
		expect(screen.getByRole("textbox")).toHaveValue("Jane");
		expect(inputRef.current).toBe(screen.getByRole("textbox"));
	});

	it("leaves a controlled value to its owner", async () => {
		const { input, onChange } = renderCombobox({ value: "" });
		await userEvent.click(input);
		await userEvent.click(screen.getByRole("option", { name: "Derry" }));
		expect(onChange).toHaveLastReturnedWith("Derry");
		expect(input).toHaveValue("");
	});
});
