import {
	act,
	cleanup,
	fireEvent,
	render,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { vi } from "vitest";
import { page } from "vitest/browser";
import SideSheet, { SideSheetActions, SideSheetBody } from "./SideSheet";
import { SideSheetHeader, SideSheetTitle } from "./sideSheetHeader";

afterEach(cleanup);

const ModalExample = (): React.JSX.Element => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button onClick={() => setOpen(true)} type="button">
				Open sheet
			</button>
			<SideSheet
				isOpen={open}
				onApply={() => setOpen(false)}
				onClose={() => setOpen(false)}
				title="Filters"
			>
				<button type="button">Filter option</button>
			</SideSheet>
		</>
	);
};

describe("SideSheet", () => {
	it("traps modal focus and restores it on Escape", async () => {
		const user = userEvent.setup();
		const view = render(<ModalExample />);
		const trigger = view.getByRole("button", { name: "Open sheet" });
		await user.click(trigger);
		const dialog = view.getByRole("dialog", { name: "Filters" });
		expect(
			within(dialog).getByRole("heading", { level: 2, name: "Filters" }),
		).toBeVisible();
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(
			within(dialog).getByRole("button", { name: "Filter option" }),
		).toHaveFocus();
		await user.tab({ shift: true });
		expect(
			within(dialog).getByRole("button", { name: "Close side sheet" }),
		).toHaveFocus();
		await user.tab({ shift: true });
		expect(within(dialog).getByRole("button", { name: "Apply" })).toHaveFocus();
		await user.keyboard("{Escape}");
		await waitFor(() => expect(trigger).toHaveFocus());
		await waitFor(() =>
			expect(view.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	});

	it("provides dismiss and apply actions without closing on apply itself", async () => {
		const user = userEvent.setup();
		const onClose = vi.fn();
		const onApply = vi.fn();
		const view = render(
			<SideSheet
				isOpen={true}
				onApply={onApply}
				onClose={onClose}
				title="Settings"
			>
				Content
			</SideSheet>,
		);
		await user.click(view.getByRole("button", { name: "Apply" }));
		expect(onApply).toHaveBeenCalledOnce();
		expect(onClose).not.toHaveBeenCalled();
		await user.click(view.getByRole("button", { name: "Close side sheet" }));
		expect(onClose).toHaveBeenCalledOnce();
		view.rerender(
			<SideSheet
				isApplying={true}
				isOpen={true}
				onApply={onApply}
				onClose={onClose}
				title="Settings"
			>
				Content
			</SideSheet>,
		);
		expect(view.getByRole("button", { name: "Apply" })).toBeDisabled();
	});

	it("dismisses a modal through its translucent scrim", async () => {
		const user = userEvent.setup();
		const onClose = vi.fn();
		const view = render(
			<SideSheet
				isOpen={true}
				onApply={vi.fn()}
				onClose={onClose}
				title="Filters"
			>
				Content
			</SideSheet>,
		);
		const dialog = view.getByRole("dialog", { name: "Filters" });
		const overlay = dialog.previousElementSibling;
		if (!(overlay instanceof HTMLElement)) throw new Error("Missing scrim");
		overlay.style.setProperty("--md-sys-color-scrim", "black");
		expect(getComputedStyle(overlay).backgroundColor).toMatch(/0\.32/u);
		await user.click(overlay);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("anchors modal sheets to the left in RTL", () => {
		const view = render(
			<SideSheet
				dir="rtl"
				isOpen={true}
				onApply={vi.fn()}
				onClose={vi.fn()}
				title="Filters"
			>
				Content
			</SideSheet>,
		);
		const dialog = view.getByRole("dialog", { name: "Filters" });
		expect(getComputedStyle(dialog).direction).toBe("rtl");
		expect(getComputedStyle(dialog).left).toBe("0px");
		expect(getComputedStyle(dialog).borderTopRightRadius).toBe("16px");
	});

	it("retains custom width and child-managed scrolling for search", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(1200, 800);
			const view = render(
				<SideSheet
					disableContentScroll={true}
					isOpen={true}
					onApply={vi.fn()}
					onClose={vi.fn()}
					title="Search"
					width="900px"
				>
					<div>Search results</div>
				</SideSheet>,
			);
			const dialog = view.getByRole("dialog", { name: "Search" });
			const body = view.getByText("Search results").parentElement;
			if (!body) throw new Error("Missing sheet body");
			expect(dialog.getBoundingClientRect().width).toBe(900);
			expect(getComputedStyle(body).overflowY).toBe("hidden");
		} finally {
			await page.viewport(width, height);
		}
	});

	it("uses an inline, non-modal surface that leaves the main content usable", async () => {
		const user = userEvent.setup();
		const onClick = vi.fn();
		const view = render(
			<>
				<button onClick={onClick} type="button">
					Main content
				</button>
				<SideSheet aria-label="Person details" variant="standard">
					<SideSheetHeader>
						<SideSheetTitle>Person</SideSheetTitle>
					</SideSheetHeader>
					<SideSheetBody>Details</SideSheetBody>
					<SideSheetActions>
						<button type="button">Save</button>
					</SideSheetActions>
				</SideSheet>
			</>,
		);
		expect(
			view.getByRole("complementary", { name: "Person details" }),
		).toBeVisible();
		expect(view.queryByRole("dialog")).not.toBeInTheDocument();
		await user.click(view.getByRole("button", { name: "Main content" }));
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("fits narrow viewports and keeps actions outside the scrolling content", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(360, 640);
			const view = render(
				<SideSheet
					isOpen={true}
					onApply={vi.fn()}
					onClose={vi.fn()}
					title="Long content"
				>
					<div style={{ flexShrink: 0, height: "200vh" }}>Long body</div>
				</SideSheet>,
			);
			const dialog = view.getByRole("dialog", { name: "Long content" });
			const body = view.getByText("Long body").parentElement;
			if (!body) throw new Error("Missing sheet body");
			expect(dialog.getBoundingClientRect().width).toBeLessThanOrEqual(360);
			expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
			expect(getComputedStyle(body).overflowY).toBe("auto");
			const apply = view.getByRole("button", { name: "Apply" });
			const footer = apply.parentElement;
			if (!footer) throw new Error("Missing sheet footer");
			footer.style.setProperty(
				"--md-sys-color-outline-variant",
				"rgb(81, 90, 85)",
			);
			await waitFor(() =>
				expect(getComputedStyle(footer).borderTopColor).toBe("rgb(81, 90, 85)"),
			);
			await act(async () => {
				body.scrollTop = body.scrollHeight;
				fireEvent.scroll(body);
			});
			await waitFor(() =>
				expect(getComputedStyle(footer).borderTopColor).toBe(
					"rgba(0, 0, 0, 0)",
				),
			);
			expect(
				view.getByRole("button", { name: "Apply" }).getBoundingClientRect()
					.bottom,
			).toBeLessThanOrEqual(dialog.getBoundingClientRect().bottom);
			view.unmount();
		} finally {
			await page.viewport(width, height);
		}
	});
});

import "@styles/main.css";
