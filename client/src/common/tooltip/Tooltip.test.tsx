import IconButton from "@common/button/icon-button/IconButton";
import SideSheet from "@common/side-sheet/SideSheet";
import {
	act,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Tooltip from "./Tooltip";

describe("Tooltip", () => {
	it("displays tooltips above modal sheets and preserves the close action", async () => {
		const user = userEvent.setup();
		const onClose = vi.fn();
		render(
			<SideSheet
				isOpen={true}
				onApply={vi.fn()}
				onClose={onClose}
				title="Filters"
			>
				<Tooltip
					content="Copy filter"
					trigger={<button type="button">Copy</button>}
				/>
			</SideSheet>,
		);
		await user.hover(screen.getByRole("button", { name: "Copy" }));
		const tooltip = await screen.findByRole("tooltip", { name: "Copy filter" });
		const content = tooltip.closest(
			"[data-radix-popper-content-wrapper]",
		)?.firstElementChild;
		if (!(content instanceof HTMLElement)) {
			throw new Error("Missing tooltip content");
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
		const close = screen.getByRole("button", { name: "Close side sheet" });
		await user.hover(close);
		expect(
			await screen.findByRole("tooltip", { name: "Close side sheet" }),
		).toBeInTheDocument();
		await user.click(close);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("does not render a nested button when the trigger is already a button", () => {
		const { container } = render(
			<Tooltip
				content="Tooltip content"
				trigger={<button type="button">Open</button>}
			/>,
		);

		expect(container.querySelectorAll("button")).toHaveLength(1);
	});

	it("wraps a text trigger in one button", () => {
		const { container } = render(
			<Tooltip content="Required field" trigger="*" />,
		);

		expect(container.querySelectorAll("button")).toHaveLength(1);
		expect(container.querySelector("button")).toHaveTextContent("*");
		expect(container.querySelector("button")).toHaveAttribute("tabindex", "0");
	});

	it("shows rich content when its trigger receives keyboard focus", async () => {
		render(
			<Tooltip
				actions={<button type="button">Learn more</button>}
				content="Supporting text"
				title="Headline"
				trigger={<button type="button">Help</button>}
			/>,
		);

		fireEvent.focus(screen.getByRole("button", { name: "Help" }));

		const tooltip = await screen.findByRole("tooltip");
		expect(tooltip).toHaveTextContent("Headline");
		expect(tooltip).toHaveTextContent("Supporting text");
		expect(tooltip).toContainElement(
			screen.getByRole("button", { name: "Learn more" }),
		);
	});

	it("renders when only a headline and trigger are provided", async () => {
		render(<Tooltip title="Headline" trigger="?" />);

		fireEvent.focus(screen.getByRole("button", { name: "?" }));

		expect(await screen.findByRole("tooltip")).toHaveTextContent("Headline");
	});

	it("keeps rich tooltip actions available in keyboard focus order", async () => {
		const user = userEvent.setup();
		render(
			<Tooltip
				actions={<button type="button">Learn more</button>}
				content="Supporting text"
				trigger={<button type="button">Help</button>}
			/>,
		);

		await user.tab();
		await screen.findByRole("tooltip");
		await user.tab();

		expect(screen.getByRole("button", { name: "Learn more" })).toHaveFocus();
		expect(screen.getByRole("tooltip")).toBeInTheDocument();
	});

	it("closes 300ms after focus leaves its trigger", async () => {
		vi.useFakeTimers();

		try {
			render(<Tooltip content="Supporting text" trigger="Help" />);
			const trigger = screen.getByRole("button", { name: "Help" });

			fireEvent.focus(trigger);
			expect(screen.getByRole("tooltip")).toBeInTheDocument();
			fireEvent.blur(trigger);

			await act(async () => {
				vi.advanceTimersByTime(299);
			});
			expect(screen.getByRole("tooltip")).toBeInTheDocument();
			expect(trigger).not.toHaveAttribute("data-state", "closed");

			await act(async () => {
				vi.advanceTimersByTime(1);
			});
			// Assert on the trigger: once closed, the content may already have
			// unmounted (exit timing varies), so it isn't a stable target.
			expect(trigger).toHaveAttribute("data-state", "closed");
		} finally {
			vi.useRealTimers();
		}
	});

	it("closes immediately when Escape is pressed", async () => {
		const user = userEvent.setup();
		render(<Tooltip content="Supporting text" trigger="Help" />);

		await user.tab();
		const tooltip = await screen.findByRole("tooltip");
		await user.keyboard("{Escape}");

		expect(tooltip).toHaveAttribute("data-state", "closed");
	});

	it("keeps the trigger's own background", () => {
		const root = document.documentElement;
		root.style.setProperty("--md-sys-color-primary", "rgb(1, 2, 3)");
		try {
			render(
				<Tooltip
					content="Save filter"
					trigger={
						<IconButton aria-label="Save" variant="filled">
							S
						</IconButton>
					}
				/>,
			);
			expect(
				getComputedStyle(screen.getByRole("button", { name: "Save" }))
					.backgroundColor,
			).toBe("rgb(1, 2, 3)");
		} finally {
			root.style.removeProperty("--md-sys-color-primary");
		}
	});

	it("does not render without content or a trigger", () => {
		const { container } = render(
			<>
				<Tooltip trigger="*" />
				<Tooltip content="Required field" />
			</>,
		);

		expect(container).toBeEmptyDOMElement();
	});
});

import "@styles/main.css";
