import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import PopoverPanel from "./PopoverPanel";

const MenuHarness = ({
	onClose = vi.fn(),
}: {
	readonly onClose?: () => void;
}) => {
	const [isOpen, setIsOpen] = useState(false);
	return (
		<PopoverPanel
			isOpen={isOpen}
			label="Record actions"
			onClose={() => {
				setIsOpen(false);
				onClose();
			}}
			renderTrigger={(triggerProps) => (
				<button
					aria-label="Actions"
					onClick={() => setIsOpen((previous) => !previous)}
					type="button"
					{...triggerProps}
				>
					Actions
				</button>
			)}
		>
			<button role="menuitem" type="button">
				Edit
			</button>
			<button disabled={true} role="menuitem" type="button">
				Delete
			</button>
		</PopoverPanel>
	);
};

describe("PopoverPanel", () => {
	it("keeps the menu on screen at either edge and repositions on resize", () => {
		const { container } = render(
			<div style={{ left: 0, position: "fixed", top: 80 }}>
				<PopoverPanel
					isOpen={true}
					label="Edge actions"
					onClose={vi.fn()}
					renderTrigger={(triggerProps) => (
						<button type="button" {...triggerProps}>
							Open
						</button>
					)}
				>
					<button role="menuitem" type="button">
						Find A Grave Import
					</button>
				</PopoverPanel>
			</div>,
		);
		const menu = screen.getByRole("menu", { name: "Edge actions" });
		const trigger = screen.getByRole("button", { name: "Open" });
		const wrapper = container.firstElementChild;
		expect(wrapper).toBeInstanceOf(HTMLElement);
		if (!(wrapper instanceof HTMLElement)) {
			throw new Error("Menu wrapper was not rendered");
		}
		menu.style.animation = "none";

		expect(menu.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);

		wrapper.style.left = "auto";
		wrapper.style.right = "0";
		globalThis.dispatchEvent(new Event("resize"));

		expect(menu.getBoundingClientRect().right).toBeLessThanOrEqual(
			window.innerWidth,
		);

		wrapper.style.right = "16px";
		globalThis.dispatchEvent(new Event("resize"));
		expect(menu.getBoundingClientRect().right).toBeCloseTo(
			trigger.getBoundingClientRect().right,
			1,
		);

		wrapper.dir = "rtl";
		wrapper.style.right = "0";
		globalThis.dispatchEvent(new Event("resize"));
		expect(menu.getBoundingClientRect().right).toBeLessThanOrEqual(
			window.innerWidth,
		);
		expect(menu.getBoundingClientRect().left).toBeGreaterThanOrEqual(0);
	});

	it("opens with menu semantics and keyboard focus on the first enabled item", async () => {
		const user = userEvent.setup();
		render(<MenuHarness />);

		await user.click(screen.getByRole("button", { name: "Actions" }));

		expect(
			screen.getByRole("menu", { name: "Record actions" }),
		).toBeInTheDocument();
		expect(screen.getByRole("menuitem", { name: "Edit" })).toHaveFocus();
		expect(screen.getByRole("button", { name: "Actions" })).toHaveAttribute(
			"aria-haspopup",
			"menu",
		);
	});

	it("closes on a press anywhere outside, including above the page content", async () => {
		const onClose = vi.fn();
		const user = userEvent.setup();
		render(
			<>
				<header style={{ position: "relative", zIndex: 100 }}>App bar</header>
				<MenuHarness onClose={onClose} />
			</>,
		);
		await user.click(screen.getByRole("button", { name: "Actions" }));
		await user.click(screen.getByText("App bar"));

		expect(onClose).toHaveBeenCalledOnce();
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
	});

	it("supports arrow navigation and Escape dismissal", async () => {
		const onClose = vi.fn();
		const user = userEvent.setup();
		render(<MenuHarness onClose={onClose} />);

		await user.click(screen.getByRole("button", { name: "Actions" }));
		await user.keyboard("{ArrowDown}");

		expect(screen.queryByRole("menuitem", { name: "Delete" })).toBeDisabled();
		await user.keyboard("{Escape}");

		expect(onClose).toHaveBeenCalled();
		expect(screen.queryByRole("menu")).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus();
	});
});

it("is not clipped by a scrolling container and opens upward near the bottom edge", () => {
	render(
		<div
			style={{
				bottom: 0,
				height: 30,
				left: 200,
				overflow: "hidden",
				position: "fixed",
				width: 80,
			}}
		>
			<PopoverPanel
				isOpen={true}
				label="Clipped actions"
				onClose={vi.fn()}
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
	const menu = screen.getByRole("menu", { name: "Clipped actions" });
	menu.style.animation = "none";
	const bounds = menu.getBoundingClientRect();
	expect(bounds.bottom).toBeLessThanOrEqual(
		screen.getByRole("button", { name: "Open" }).getBoundingClientRect().top,
	);
	expect(
		menu.contains(
			document.elementFromPoint(
				bounds.left + bounds.width / 2,
				bounds.top + bounds.height / 2,
			),
		),
	).toBe(true);
});
