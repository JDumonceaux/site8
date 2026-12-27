import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PopoverPanel from "./PopoverPanel";

afterEach(cleanup);

const ITEMS = (
	<>
		<button role="menuitem" type="button">
			Edit
		</button>
		<button disabled={true} role="menuitem" type="button">
			Delete
		</button>
		<button aria-disabled="true" role="menuitem" type="button">
			Merge
		</button>
		<button aria-checked={false} role="menuitemradio" type="button">
			Blue
		</button>
		<button role="menuitem" type="button">
			Move
		</button>
	</>
);

const renderMenu = ({
	children = ITEMS,
	...props
}: Partial<ComponentProps<typeof PopoverPanel>> = {}) => {
	const onClose = vi.fn();
	render(
		<PopoverPanel
			isOpen={true}
			label="Actions"
			onClose={onClose}
			renderTrigger={(triggerProps) => (
				<button type="button" {...triggerProps}>
					Open
				</button>
			)}
			{...props}
		>
			{children}
		</PopoverPanel>,
	);
	return { onClose, trigger: screen.queryByRole("button", { name: "Open" }) };
};

describe("PopoverPanel keyboard navigation", () => {
	it.each([
		["{ArrowDown}", "Blue"],
		["{ArrowDown}{ArrowDown}", "Move"],
		["{ArrowDown}{ArrowDown}{ArrowDown}", "Edit"],
		["{ArrowUp}", "Move"],
		["{ArrowUp}{ArrowUp}", "Blue"],
		["{End}", "Move"],
		["{End}{Home}", "Edit"],
	])("moves with %s to %s, skipping disabled items", async (keys, name) => {
		renderMenu();
		await userEvent.keyboard(keys);
		expect(document.activeElement).toHaveTextContent(name);
	});

	it.each([
		["ArrowDown", "Edit"],
		["ArrowUp", "Move"],
	])("enters the open menu from the trigger with %s", (key, name) => {
		const { trigger } = renderMenu();
		trigger?.focus();
		expect(trigger).toHaveFocus();
		fireEvent.keyDown(document.activeElement ?? document.body, { key });
		expect(screen.getByRole("menuitem", { name })).toHaveFocus();
	});

	it("closes on Tab without blocking the focus move", () => {
		const { onClose } = renderMenu();
		const isDefaultAllowed = fireEvent.keyDown(
			screen.getByRole("menuitem", { name: "Edit" }),
			{ key: "Tab" },
		);
		expect(isDefaultAllowed).toBe(true);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("leaves other keys alone", () => {
		const { onClose } = renderMenu();
		const item = screen.getByRole("menuitem", { name: "Edit" });
		expect(fireEvent.keyDown(item, { key: "a" })).toBe(true);
		expect(item).toHaveFocus();
		expect(onClose).not.toHaveBeenCalled();
	});

	it("leaves navigation keys alone when there is nothing to focus", () => {
		renderMenu({ children: <span>No actions</span> });
		expect(
			fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" }),
		).toBe(true);
	});

	it.each(["ArrowDown", "Escape", "Tab"])("ignores %s while closed", (key) => {
		const { onClose, trigger } = renderMenu({ isOpen: false });
		if (!trigger) throw new Error("Missing trigger");
		expect(fireEvent.keyDown(trigger, { key })).toBe(true);
		expect(onClose).not.toHaveBeenCalled();
	});
});

describe("PopoverPanel trigger and placement", () => {
	it("links the trigger to the menu only while open", () => {
		const { trigger } = renderMenu();
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(trigger).toHaveAttribute(
			"aria-controls",
			screen.getByRole("menu").id,
		);
		cleanup();
		const { trigger: closedTrigger } = renderMenu({ isOpen: false });
		expect(closedTrigger).toHaveAttribute("aria-expanded", "false");
		expect(closedTrigger).not.toHaveAttribute("aria-controls");
	});

	it("accepts a trigger that is only text", () => {
		renderMenu({ renderTrigger: () => "Actions for Jane" });
		expect(screen.getByText("Actions for Jane")).toBeVisible();
		expect(screen.getByRole("menu")).toBeInTheDocument();
	});

	it.each(["bottom", "top"] as const)("opens at the %s", (placement) => {
		render(
			<div style={{ left: 200, position: "fixed", top: 300 }}>
				<PopoverPanel
					isOpen={true}
					label="Actions"
					onClose={vi.fn()}
					placement={placement}
					renderTrigger={(triggerProps) => (
						<button type="button" {...triggerProps}>
							Open
						</button>
					)}
				>
					<button role="menuitem" type="button">
						Edit
					</button>
				</PopoverPanel>
			</div>,
		);
		const menu = screen.getByRole("menu");
		menu.style.animation = "none";
		const bounds = menu.getBoundingClientRect();
		const anchor = screen
			.getByRole("button", { name: "Open" })
			.getBoundingClientRect();
		expect(
			placement === "top"
				? anchor.top - bounds.bottom
				: bounds.top - anchor.bottom,
		).toBeGreaterThanOrEqual(0);
	});
});

const renderPanel = () =>
	renderMenu({
		children: (
			<>
				<input aria-label="Count" defaultValue="12" />
				<button aria-checked={false} role="menuitemradio" type="button">
					Red
				</button>
				<button aria-checked={false} role="menuitemradio" type="button">
					Blue
				</button>
			</>
		),
	});

describe("PopoverPanel with a text box", () => {
	it("focuses the first choice on opening", () => {
		renderPanel();
		expect(screen.getByRole("menuitemradio", { name: "Red" })).toHaveFocus();
	});

	it("moves with Tab between the choices and the text box, then closes", async () => {
		const { onClose } = renderPanel();
		const user = userEvent.setup();
		await user.keyboard("{ArrowDown}");
		await user.tab({ shift: true });
		expect(screen.getByRole("textbox")).toHaveFocus();
		await user.tab();
		expect(screen.getByRole("menuitemradio", { name: "Red" })).toHaveFocus();
		expect(onClose).not.toHaveBeenCalled();
		await user.tab();
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("closes on Shift+Tab from the first stop", async () => {
		const { onClose } = renderPanel();
		const user = userEvent.setup();
		await user.tab({ shift: true });
		await user.tab({ shift: true });
		expect(onClose).toHaveBeenCalledOnce();
	});

	it.each(["Home", "End", "ArrowDown", "ArrowUp"])(
		"leaves %s to the text box",
		(key) => {
			renderPanel();
			const input = screen.getByRole("textbox");
			input.focus();
			expect(fireEvent.keyDown(input, { key })).toBe(true);
			expect(input).toHaveFocus();
		},
	);
});
