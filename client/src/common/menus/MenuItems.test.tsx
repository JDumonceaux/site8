import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Menu, { type MenuEntry } from "./Menu";

afterEach(cleanup);

const createAction = (
	label: string,
	options: Partial<Extract<MenuEntry, { kind: "action" }>> = {},
): MenuEntry => ({
	id: label,
	kind: "action",
	label,
	onSelect: vi.fn(),
	...options,
});

const SUBMENU: MenuEntry = {
	id: "Search",
	items: [createAction("Ancestry"), createAction("Newspapers")],
	kind: "submenu",
	label: "Search",
};

const renderMenu = (items: readonly MenuEntry[]) => {
	const onClose = vi.fn();
	render(
		<Menu
			isOpen={true}
			items={items}
			label="Actions"
			onClose={onClose}
			renderTrigger={(triggerProps) => (
				<button type="button" {...triggerProps}>
					Open
				</button>
			)}
		/>,
	);
	return { onClose };
};

const getItem = (name: string): HTMLElement =>
	screen.getByRole("menuitem", { name });

describe("Menu links", () => {
	it("passes link attributes and closes when followed", async () => {
		const { onClose } = renderMenu([
			{
				href: "#record",
				id: "record",
				kind: "link",
				label: "Record",
				rel: "noopener",
				target: "_self",
			},
		]);
		const link = getItem("Record");
		expect(link).toHaveAttribute("href", "#record");
		expect(link).toHaveAttribute("rel", "noopener");
		expect(link).toHaveAttribute("target", "_self");
		expect(link).toHaveFocus();
		await userEvent.click(link);
		expect(onClose).toHaveBeenCalledOnce();
		expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
	});

	it.each([
		{ disabled: false, href: null },
		{ disabled: true, href: "#record" },
	])(
		"disables a link with address $href and disabled $disabled",
		({ disabled, href }) => {
			renderMenu([
				{ disabled, href, id: "record", kind: "link", label: "Record" },
			]);
			expect(getItem("Record")).toBeDisabled();
			expect(getItem("Record")).not.toHaveAttribute("href");
		},
	);
});

describe("Menu items", () => {
	it.each(["action", "link"] as const)(
		"shows the extra content of an %s",
		(kind) => {
			const content = {
				id: "edit",
				label: "Edit",
				leading: <svg data-testid="leading" />,
				supportingText: "Change details",
				trailing: "Ctrl+E",
			};
			renderMenu([
				kind === "link"
					? { ...content, href: "#edit", kind }
					: { ...content, kind, onSelect: vi.fn() },
			]);
			const item = screen.getByRole("menuitem");
			expect(item).toHaveTextContent("EditChange detailsCtrl+E");
			expect(item).toContainElement(screen.getByTestId("leading"));
		},
	);

	it("exposes a choice as a checkbox whether or not it is selected", () => {
		renderMenu([
			createAction("Living", { selected: false }),
			createAction("Deceased", { selected: true }),
		]);
		expect(
			screen.getByRole("menuitemcheckbox", { checked: false, name: "Living" }),
		).toBeVisible();
		expect(
			screen.getByRole("menuitemcheckbox", { checked: true, name: "Deceased" }),
		).toBeVisible();
	});

	it("separates entries and opens a submenu inside a labelled group", async () => {
		renderMenu([
			createAction("Edit"),
			{ id: "divider", kind: "divider" },
			{ id: "empty", items: [], kind: "group", label: "Empty" },
			{ id: "records", items: [SUBMENU], kind: "group", label: "Records" },
			{ id: "gap", kind: "gap" },
		]);
		expect(screen.getAllByRole("separator")).toHaveLength(2);
		expect(screen.getByRole("group", { name: "Records" })).toContainElement(
			getItem("Search"),
		);
		await userEvent.click(getItem("Search"));
		expect(screen.getByRole("menu", { name: "Search" })).toBeVisible();
	});
});

describe("Menu keyboard navigation", () => {
	it.each([
		["{ArrowUp}", "Move"],
		["{ArrowUp}{ArrowUp}", "Merge"],
		["{End}{ArrowDown}", "Edit"],
		["{ArrowDown}", "Merge"],
		["{End}", "Move"],
		["{End}{Home}", "Edit"],
	])("moves with %s to %s, skipping disabled items", async (keys, name) => {
		renderMenu([
			createAction("Edit"),
			createAction("Delete", { disabled: true }),
			createAction("Merge"),
			createAction("Move"),
		]);
		await userEvent.keyboard(keys);
		expect(getItem(name)).toHaveFocus();
	});

	it("leaves keys alone when they do nothing", () => {
		const { onClose } = renderMenu([createAction("Edit", { disabled: true })]);
		const menu = screen.getByRole("menu");
		for (const key of ["ArrowDown", "ArrowLeft", "ArrowRight", "a"]) {
			expect(fireEvent.keyDown(menu, { key })).toBe(true);
		}
		expect(onClose).not.toHaveBeenCalled();
	});

	it.each(["{ArrowLeft}", "{Escape}"])(
		"returns to the parent item with %s",
		async (key) => {
			const user = userEvent.setup();
			const { onClose } = renderMenu([SUBMENU]);
			await user.keyboard("{ArrowRight}");
			expect(getItem("Search")).toHaveAttribute("aria-expanded", "true");
			expect(getItem("Ancestry")).toHaveFocus();
			await user.keyboard(key);
			expect(getItem("Search")).toHaveFocus();
			expect(getItem("Search")).toHaveAttribute("aria-expanded", "false");
			expect(onClose).not.toHaveBeenCalled();
		},
	);

	it("closes every level on Tab from a submenu", async () => {
		const { onClose } = renderMenu([SUBMENU]);
		await userEvent.keyboard("{ArrowRight}{Tab}");
		expect(onClose).toHaveBeenCalledOnce();
	});
});

describe("Menu pointer", () => {
	const items: readonly MenuEntry[] = [
		createAction("Edit"),
		SUBMENU,
		{ href: "#record", id: "record", kind: "link", label: "Record" },
		createAction("Delete", { disabled: true }),
	];

	it.each(["Edit", "Record"])(
		"opens a submenu on mouse hover and closes it over %s",
		async (name) => {
			const user = userEvent.setup();
			renderMenu(items);
			await user.hover(getItem("Search"));
			expect(screen.getByRole("menu", { name: "Search" })).toBeVisible();
			await user.hover(getItem(name));
			expect(getItem(name)).toHaveFocus();
			expect(
				screen.queryByRole("menu", { name: "Search" }),
			).not.toBeInTheDocument();
		},
	);

	it("does not react to touch before it is pressed", () => {
		renderMenu(items);
		for (const name of ["Search", "Record"]) {
			fireEvent.pointerEnter(getItem(name), { pointerType: "touch" });
		}
		expect(getItem("Edit")).toHaveFocus();
		expect(
			screen.queryByRole("menu", { name: "Search" }),
		).not.toBeInTheDocument();
	});

	it("keeps focus when hovering a disabled item", () => {
		renderMenu(items);
		fireEvent.pointerEnter(getItem("Delete"), { pointerType: "mouse" });
		expect(getItem("Edit")).toHaveFocus();
	});
});

it.each([
	{ align: "start", placement: "bottom" },
	{ align: "end", placement: "bottom" },
	{ align: "start", placement: "top" },
	{ align: "end", placement: "top" },
	// Open from the first render, before the trigger's ref is attached.
	{ align: "start", isInitiallyOpen: true, placement: "bottom" },
	{ align: "end", isInitiallyOpen: true, placement: "top" },
] as const)(
	"places the menu at $placement $align of its trigger, initially open: $isInitiallyOpen",
	({ align, isInitiallyOpen = false, placement }) => {
		const renderPlaced = (isOpen: boolean) => (
			<div style={{ left: 200, position: "fixed", top: 300 }}>
				<Menu
					align={align}
					color="vibrant"
					isOpen={isOpen}
					items={[createAction("Edit")]}
					label="Actions"
					onClose={vi.fn()}
					placement={placement}
					renderTrigger={(triggerProps) => (
						<button type="button" {...triggerProps}>
							Open
						</button>
					)}
				/>
			</div>
		);
		const view = render(renderPlaced(isInitiallyOpen));
		view.rerender(renderPlaced(true));
		const menu = screen.getByRole("menu").getBoundingClientRect();
		const trigger = screen
			.getByRole("button", { name: "Open" })
			.getBoundingClientRect();
		const gap =
			placement === "top"
				? trigger.top - menu.bottom
				: menu.top - trigger.bottom;
		expect(gap).toBeGreaterThanOrEqual(0);
		const offset =
			align === "start" ? menu.left - trigger.left : menu.right - trigger.right;
		expect(offset).toBeCloseTo(0, 0);
	},
);
