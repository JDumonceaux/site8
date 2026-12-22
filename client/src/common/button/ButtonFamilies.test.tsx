import { AddIcon } from "@common/icons";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Button from "./Button";
import ButtonGroup from "./ButtonGroup";
import FabMenu from "./FabMenu";
import FloatingActionButton from "./FloatingActionButton";
import IconButton from "./icon-button/IconButton";
import SplitButton from "./SplitButton";

describe("Material button families", () => {
	it("renders FAB and extended FAB geometry and native action behavior", async () => {
		const onClick = vi.fn();
		render(
			<>
				<FloatingActionButton aria-label="Add record" onClick={onClick}>
					<AddIcon isAriaHidden={true} />
				</FloatingActionButton>
				<FloatingActionButton extended={true}>
					<AddIcon isAriaHidden={true} />
					Create record
				</FloatingActionButton>
			</>,
		);
		const fab = screen.getByRole("button", { name: "Add record" });
		const extended = screen.getByRole("button", { name: "Create record" });
		expect(fab.getBoundingClientRect().width).toBe(56);
		expect(fab.getBoundingClientRect().height).toBe(56);
		expect(extended.getBoundingClientRect().width).toBeGreaterThan(80);
		expect(extended.getBoundingClientRect().height).toBe(56);
		await userEvent.click(fab);
		expect(onClick).toHaveBeenCalledTimes(1);
	});

	it("groups independent and controlled toggle buttons without changing their semantics", () => {
		render(
			<ButtonGroup aria-label="View" variant="connected">
				<Button aria-pressed={false}>List</Button>
				<Button aria-pressed={true}>Map</Button>
			</ButtonGroup>,
		);
		const group = screen.getByRole("group", { name: "View" });
		expect(within(group).getByRole("button", { name: "List" })).toHaveAttribute(
			"aria-pressed",
			"false",
		);
		expect(within(group).getByRole("button", { name: "Map" })).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		expect(getComputedStyle(group).gap).toBe("2px");
	});

	it.each([
		["small", 56, 16, 8],
		["medium", 80, 26, 12],
		["large", 96, 28, 16],
	] as const)(
		"uses the specified %s extended FAB spacing",
		(size, height, padding, gap) => {
			render(
				<FloatingActionButton extended={true} size={size}>
					<AddIcon isAriaHidden={true} />
					Create
				</FloatingActionButton>,
			);
			const button = screen.getByRole("button", { name: "Create" });
			const style = getComputedStyle(button);
			expect(button.getBoundingClientRect().height).toBe(height);
			expect(style.paddingInlineStart).toBe(`${padding}px`);
			expect(style.gap).toBe(`${gap}px`);
		},
	);

	it.each([
		["standard", "ltr"],
		["standard", "rtl"],
		["connected", "ltr"],
		["connected", "rtl"],
	] as const)(
		"keeps %s group icon button edges clickable in %s",
		(variant, direction) => {
			render(
				<div dir={direction} style={{ padding: 32 }}>
					<ButtonGroup aria-label="Actions" size="xs" variant={variant}>
						<IconButton aria-label="First" size="xs" width="narrow">
							<AddIcon isAriaHidden={true} />
						</IconButton>
						<IconButton aria-label="Second" size="xs" width="narrow">
							<AddIcon isAriaHidden={true} />
						</IconButton>
					</ButtonGroup>
				</div>,
			);
			const first = screen.getByRole("button", { name: "First" });
			const rect = first.getBoundingClientRect();
			const x = direction === "rtl" ? rect.left + 1 : rect.right - 1;
			expect(
				document
					.elementFromPoint(x, rect.top + rect.height / 2)
					?.closest("button"),
			).toBe(first);
		},
	);

	it("keeps split primary action separate from its keyboard-operable menu", async () => {
		const onPrimary = vi.fn();
		const onSelect = vi.fn();
		render(
			<SplitButton
				items={[{ label: "Schedule", onSelect, value: "schedule" }]}
				menuLabel="Send options"
				onClick={onPrimary}
			>
				Send
			</SplitButton>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Send" }));
		expect(onPrimary).toHaveBeenCalledTimes(1);
		const trigger = screen.getByRole("button", { name: "Send options" });
		await userEvent.click(trigger);
		expect(trigger).toHaveAttribute("aria-expanded", "true");
		const item = await screen.findByRole("menuitem", { name: "Schedule" });
		await waitFor(() => expect(item).toHaveFocus());
		await userEvent.keyboard("{Enter}");
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
	});

	it.each([
		["xs", "ltr"],
		["sm", "ltr"],
		["xs", "rtl"],
		["sm", "rtl"],
	] as const)(
		"keeps the %s split primary edge clickable in %s",
		(size, direction) => {
			render(
				<div dir={direction} style={{ padding: 32 }}>
					<SplitButton items={[]} menuLabel="Send options" size={size}>
						Send
					</SplitButton>
				</div>,
			);
			const primary = screen.getByRole("button", { name: "Send" });
			const rect = primary.getBoundingClientRect();
			const x = direction === "rtl" ? rect.left + 1 : rect.right - 1;
			expect(
				document
					.elementFromPoint(x, rect.top + rect.height / 2)
					?.closest("button"),
			).toBe(primary);
		},
	);

	it("opens the FAB menu above the trigger and restores focus on Escape", async () => {
		const onSelect = vi.fn();
		render(
			<div style={{ padding: 200 }}>
				<FabMenu
					icon={<AddIcon isAriaHidden={true} />}
					items={[{ label: "New person", onSelect, value: "person" }]}
					label="Create"
				/>
			</div>,
		);
		const trigger = screen.getByRole("button", { name: "Create" });
		await userEvent.click(trigger);
		const menu = await screen.findByRole("menu", { name: "Create" });
		expect(menu.getBoundingClientRect().bottom).toBeLessThan(
			trigger.getBoundingClientRect().top,
		);
		await waitFor(() =>
			expect(
				Math.abs(
					menu.getBoundingClientRect().right -
						trigger.getBoundingClientRect().right,
				),
			).toBeLessThan(1),
		);
		await userEvent.keyboard("{Escape}");
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		expect(trigger).toHaveFocus();
		await userEvent.click(trigger);
		await userEvent.click(screen.getByRole("menuitem", { name: "New person" }));
		expect(onSelect).toHaveBeenCalledTimes(1);
		expect(trigger).toHaveFocus();
	});

	it("does not reopen a split menu after it becomes disabled and enabled", async () => {
		const items = [{ label: "Schedule", onSelect: vi.fn(), value: "schedule" }];
		const { rerender } = render(
			<SplitButton items={items} menuLabel="Send options">
				Send
			</SplitButton>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Send options" }));
		await waitFor(() => expect(screen.getByRole("menu")).toBeVisible());
		rerender(
			<SplitButton disabled={true} items={items} menuLabel="Send options">
				Send
			</SplitButton>,
		);
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		rerender(
			<SplitButton items={items} menuLabel="Send options">
				Send
			</SplitButton>,
		);
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
	});
});
