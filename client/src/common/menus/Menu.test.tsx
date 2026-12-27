import {
	cleanup,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import Menu, { type MenuEntry } from "./Menu";

afterEach(cleanup);

const Example = ({
	onSelect = () => {},
	rtl = false,
}: {
	readonly onSelect?: () => void;
	readonly rtl?: boolean;
}) => {
	const [open, setOpen] = useState(false);
	const items: readonly MenuEntry[] = [
		{ id: "edit", kind: "action", label: "Edit", onSelect },
		{
			disabled: true,
			id: "disabled",
			kind: "action",
			label: "Disabled",
			onSelect,
		},
		{ id: "divider", kind: "divider" },
		{
			id: "options",
			items: [
				{
					id: "selected",
					kind: "action",
					label: "Selected",
					onSelect,
					selected: true,
				},
				{
					id: "more",
					items: [{ id: "final", kind: "action", label: "Final", onSelect }],
					kind: "submenu",
					label: "More",
				},
			],
			kind: "submenu",
			label: "Options",
		},
	];
	return (
		<div dir={rtl ? "rtl" : "ltr"}>
			<Menu
				isOpen={open}
				items={items}
				label="Actions"
				onClose={() => setOpen(false)}
				renderTrigger={(triggerProps) => (
					<button
						onClick={() => setOpen(!open)}
						type="button"
						{...triggerProps}
					>
						Open
					</button>
				)}
			/>
			<button type="button">Outside</button>
		</div>
	);
};

describe("Menu", () => {
	it("navigates and selects nested items, restoring focus", async () => {
		const user = userEvent.setup();
		const onSelect = vi.fn();
		render(<Example onSelect={onSelect} />);
		const trigger = screen.getByRole("button", { name: "Open" });
		await user.click(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
		await user.keyboard("{ArrowDown}{ArrowRight}");
		expect(
			screen.getByRole("menuitemcheckbox", { name: "Selected" }),
		).toHaveFocus();
		expect(
			screen.getByRole("menuitemcheckbox", { name: "Selected" }),
		).toHaveAttribute("aria-checked", "true");
		await user.keyboard("{ArrowDown}{ArrowRight}");
		expect(screen.getByRole("menuitem", { name: "Final" })).toHaveFocus();
		await user.keyboard("{Enter}");
		expect(onSelect).toHaveBeenCalledOnce();
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it("closes one submenu at a time with RTL arrows and Escape", async () => {
		const user = userEvent.setup();
		render(<Example rtl={true} />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.keyboard("{End}{ArrowLeft}");
		expect(
			screen.getByRole("menuitemcheckbox", { name: "Selected" }),
		).toHaveFocus();
		await user.keyboard("{ArrowRight}");
		expect(screen.getByRole("menuitem", { name: "Options" })).toHaveFocus();
		expect(
			screen.queryByRole("menu", { name: "Options" }),
		).not.toBeInTheDocument();
		await user.keyboard("{Escape}");
		expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
	});

	it("allows Tab to leave the menu and reach the next control", async () => {
		const user = userEvent.setup();
		render(<Example />);
		await user.click(screen.getByRole("button", { name: "Open" }));
		await user.tab();
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
	});

	it("positions menus relative to the viewport inside transformed containers", async () => {
		const user = userEvent.setup();
		render(
			<div
				style={{
					height: 40,
					overflow: "hidden",
					transform: "translate(120px, 40px)",
					width: 90,
				}}
			>
				<Example />
			</div>,
		);
		const trigger = screen.getByRole("button", { name: "Open" });
		await user.click(trigger);
		const menu = screen.getByRole("menu", { name: "Actions" });
		expect(menu.getBoundingClientRect().left).toBeCloseTo(
			trigger.getBoundingClientRect().left,
			0,
		);
		expect(
			document
				.elementFromPoint(
					menu.getBoundingClientRect().left + 20,
					menu.getBoundingClientRect().top + 20,
				)
				?.closest('[role="menu"]'),
		).toBe(menu);
	});

	it("dismisses on outside interaction and positions menus within the viewport", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(400, 300);
			const user = userEvent.setup();
			render(
				<div style={{ bottom: 0, position: "fixed", right: 0 }}>
					<Example />
				</div>,
			);
			await user.click(screen.getByRole("button", { name: "Open" }));
			const rootMenu = screen.getByRole("menu", { name: "Actions" });
			await user.click(
				within(rootMenu).getByRole("menuitem", { name: "Options" }),
			);
			const child = screen.getByRole("menu", { name: "Options" });
			await waitFor(() => {
				expect(rootMenu.getBoundingClientRect().right).toBeLessThanOrEqual(
					window.innerWidth,
				);
				expect(rootMenu.getBoundingClientRect().bottom).toBeLessThanOrEqual(
					window.innerHeight,
				);
				expect(child.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
				expect(child.getBoundingClientRect().right).toBeLessThanOrEqual(
					rootMenu.getBoundingClientRect().left,
				);
			});
			await user.click(screen.getByRole("button", { name: "Outside" }));
			expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		} finally {
			cleanup();
			await page.viewport(width, height);
		}
	});
});

it("moves the submenu beside each item it is opened from", async () => {
	const user = userEvent.setup();
	render(
		<Menu
			isOpen={true}
			items={["First", "Second"].map((label) => ({
				id: label,
				items: [
					{
						id: `${label}-child`,
						kind: "action",
						label: `${label} child`,
						onSelect: vi.fn(),
					},
				],
				kind: "submenu",
				label,
			}))}
			label="Actions"
			onClose={vi.fn()}
			renderTrigger={(triggerProps) => (
				<button type="button" {...triggerProps}>
					Open
				</button>
			)}
		/>,
	);
	const expectSubmenuBeside = async (label: string): Promise<void> => {
		const item = screen.getByRole("menuitem", { name: label });
		await user.click(item);
		const submenu = await screen.findByRole("menu", { name: label });
		const parent = screen.getByRole("menu", { name: "Actions" });
		expect(submenu.getBoundingClientRect().top).toBeCloseTo(
			item.getBoundingClientRect().top,
			0,
		);
		expect(submenu.getBoundingClientRect().left).toBeCloseTo(
			parent.getBoundingClientRect().right + 4,
			0,
		);
	};
	await expectSubmenuBeside("First");
	await expectSubmenuBeside("Second");
});
