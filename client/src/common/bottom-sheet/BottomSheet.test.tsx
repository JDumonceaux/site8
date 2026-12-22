import {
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
import BottomSheet from "./BottomSheet";

afterEach(cleanup);

const Example = ({
	variant = "modal",
}: {
	readonly variant?: "modal" | "standard";
}): React.JSX.Element => {
	const [open, setOpen] = useState(false);
	return (
		<>
			<button onClick={() => setOpen(true)} type="button">
				Open sheet
			</button>
			<BottomSheet
				isOpen={open}
				onClose={() => setOpen(false)}
				title="Details"
				variant={variant}
			>
				<button type="button">Sheet action</button>
				<div style={{ flexShrink: 0, height: "1000px" }}>Long content</div>
			</BottomSheet>
		</>
	);
};

describe("BottomSheet", () => {
	it("traps modal focus and restores it on Escape even when expanded", async () => {
		const user = userEvent.setup();
		const view = render(<Example />);
		const trigger = view.getByRole("button", { name: "Open sheet" });
		await user.click(trigger);
		const dialog = view.getByRole("dialog", { name: "Details" });
		expect(dialog).toHaveAttribute("aria-modal", "true");
		const handle = within(dialog).getByRole("button", {
			name: "Expand bottom sheet",
		});
		expect(handle).toHaveFocus();
		fireEvent.click(handle);
		expect(handle).toHaveAttribute("aria-expanded", "true");
		await user.keyboard("{Escape}");
		await waitFor(() => expect(trigger).toHaveFocus());
		await waitFor(() =>
			expect(view.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	});

	it("keeps the standard sheet non-modal and allows dismissal", async () => {
		const user = userEvent.setup();
		const view = render(<Example variant="standard" />);
		const trigger = view.getByRole("button", { name: "Open sheet" });
		await user.click(trigger);
		expect(view.getByRole("complementary", { name: "Details" })).toBeVisible();
		expect(view.queryByRole("dialog")).not.toBeInTheDocument();
		await user.click(trigger);
		await user.click(view.getByRole("button", { name: "Close bottom sheet" }));
		expect(
			view.queryByRole("complementary", { name: "Details" }),
		).not.toBeInTheDocument();
	});

	it("fits Material dimensions and expands and collapses with the handle", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(360, 640);
			const view = render(
				<BottomSheet isOpen={true} onClose={vi.fn()} title="Details">
					<div style={{ flexShrink: 0, height: "1000px" }}>Long content</div>
				</BottomSheet>,
			);
			const sheet = view.getByRole("dialog", { name: "Details" });
			const handle = view.getByRole("button", { name: "Expand bottom sheet" });
			expect(sheet.getBoundingClientRect().height).toBeLessThanOrEqual(320);
			expect(sheet.getBoundingClientRect().width).toBe(360);
			expect(getComputedStyle(sheet).borderTopLeftRadius).toBe("28px");
			expect(handle.getBoundingClientRect().width).toBe(48);
			expect(handle.getBoundingClientRect().height).toBe(48);
			const body = view.getByText("Long content").parentElement;
			if (!body) throw new Error("Missing sheet body");
			expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
			fireEvent.click(handle);
			expect(handle).toHaveAttribute("aria-expanded", "true");
			await waitFor(() =>
				expect(sheet.getBoundingClientRect().height).toBeGreaterThan(320),
			);
			fireEvent.click(handle);
			expect(handle).toHaveAttribute("aria-expanded", "false");
		} finally {
			await page.viewport(width, height);
		}
	});

	it("tracks a drag, snaps upward, and dismisses on a downward drag", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(360, 640);
			const onClose = vi.fn();
			const view = render(
				<BottomSheet isOpen={true} onClose={onClose} title="Details">
					<div style={{ flexShrink: 0, height: "1000px" }}>Long content</div>
				</BottomSheet>,
			);
			const handle = view.getByRole("button", { name: "Expand bottom sheet" });
			vi.spyOn(handle, "setPointerCapture").mockImplementation(() => {});
			fireEvent.pointerDown(handle, { button: 0, clientY: 400, pointerId: 1 });
			fireEvent.pointerMove(handle, { clientY: 200, pointerId: 1 });
			expect(
				view.getByRole("dialog").getBoundingClientRect().height,
			).toBeGreaterThan(320);
			fireEvent.pointerUp(handle, { clientY: 200, pointerId: 1 });
			expect(handle).toHaveAttribute("aria-expanded", "true");
			fireEvent.click(handle);
			expect(handle).toHaveAttribute("aria-expanded", "true");
			fireEvent.click(handle);
			expect(handle).toHaveAttribute("aria-expanded", "false");
			await waitFor(() =>
				expect(
					view.getByRole("dialog").getBoundingClientRect().height,
				).toBeLessThanOrEqual(320),
			);
			fireEvent.pointerDown(handle, { button: 0, clientY: 400, pointerId: 2 });
			fireEvent.pointerMove(handle, { clientY: 540, pointerId: 2 });
			fireEvent.pointerUp(handle, { clientY: 540, pointerId: 2 });
			expect(onClose).toHaveBeenCalledOnce();
		} finally {
			await page.viewport(width, height);
		}
	});

	it("closes a modal when its scrim is clicked", async () => {
		const user = userEvent.setup();
		const onClose = vi.fn();
		const view = render(
			<BottomSheet isOpen={true} onClose={onClose} title="Details">
				Content
			</BottomSheet>,
		);
		const overlay = view.getByRole("dialog").previousElementSibling;
		if (!(overlay instanceof HTMLElement)) throw new Error("Missing scrim");
		await user.click(overlay);
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("restores the sheet after a cancelled drag without swallowing keyboard activation", () => {
		const view = render(
			<BottomSheet isOpen={true} onClose={vi.fn()} title="Details">
				Content
			</BottomSheet>,
		);
		const handle = view.getByRole("button", { name: "Expand bottom sheet" });
		vi.spyOn(handle, "setPointerCapture").mockImplementation(() => {});
		fireEvent.pointerDown(handle, { button: 0, clientY: 400, pointerId: 1 });
		fireEvent.pointerMove(handle, { clientY: 250, pointerId: 1 });
		fireEvent.pointerCancel(handle, { clientY: 250, pointerId: 1 });
		expect(handle).toHaveAttribute("aria-expanded", "false");
		fireEvent.click(handle);
		expect(handle).toHaveAttribute("aria-expanded", "true");
	});

	it("keeps the specified margins and maximum width on larger viewports", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(700, 640);
			const view = render(
				<BottomSheet isOpen={true} onClose={vi.fn()} title="Details">
					Content
				</BottomSheet>,
			);
			const sheet = view.getByRole("dialog", { name: "Details" });
			expect(sheet.getBoundingClientRect().width).toBe(588);
			await page.viewport(1200, 640);
			expect(sheet.getBoundingClientRect().width).toBe(640);
		} finally {
			await page.viewport(width, height);
		}
	});
});

import "@styles/main.css";
