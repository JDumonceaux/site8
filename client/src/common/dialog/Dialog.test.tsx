import { cleanup, render, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { vi } from "vitest";
import { page } from "vitest/browser";
import Dialog from "./Dialog";

afterEach(cleanup);

const ControlledDialog = (): React.JSX.Element => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<button onClick={() => setIsOpen(true)} type="button">
				Open dialog
			</button>
			<Dialog isOpen={isOpen} label="Example dialog" onOpenChange={setIsOpen}>
				<button type="button">First action</button>
				<button type="button">Last action</button>
			</Dialog>
		</>
	);
};

const NestedDialogs = (): React.JSX.Element => {
	const [outerOpen, setOuterOpen] = useState(false);
	const [innerOpen, setInnerOpen] = useState(false);

	return (
		<>
			<button onClick={() => setOuterOpen(true)} type="button">
				Open outer
			</button>
			<Dialog
				isOpen={outerOpen}
				label="Outer dialog"
				onOpenChange={setOuterOpen}
			>
				<button onClick={() => setInnerOpen(true)} type="button">
					Open inner
				</button>
				<Dialog
					isOpen={innerOpen}
					label="Inner dialog"
					onOpenChange={setInnerOpen}
				>
					Inner content
				</Dialog>
			</Dialog>
		</>
	);
};

describe("Dialog", () => {
	it("labels and traps focus in the modal, then restores focus on Escape", async () => {
		const user = userEvent.setup();
		const view = render(<ControlledDialog />);
		const trigger = view.getByRole("button", { name: "Open dialog" });

		await user.click(trigger);
		const dialog = view.getByRole("dialog", { name: "Example dialog" });
		expect(dialog).toHaveAttribute("aria-modal", "true");
		expect(
			within(dialog).getByRole("button", { name: "First action" }),
		).toHaveFocus();

		await user.tab({ shift: true });
		expect(
			within(dialog).getByRole("button", { name: "Close dialog" }),
		).toHaveFocus();
		await user.keyboard("{Escape}");
		await waitFor(() => expect(trigger).toHaveFocus());
		await waitFor(() =>
			expect(view.queryByRole("dialog")).not.toBeInTheDocument(),
		);
	});

	it("uses Material dialog geometry and a 48px close target", () => {
		const view = render(
			<Dialog
				isOpen={true}
				label="Example dialog"
				onOpenChange={vi.fn()}
				size="sm"
			>
				Dialog content
			</Dialog>,
		);
		const dialog = view.getByRole("dialog", { name: "Example dialog" });
		const closeButton = within(dialog).getByRole("button", {
			name: "Close dialog",
		});

		expect(getComputedStyle(dialog).borderRadius).toBe("28px");
		expect(closeButton.getBoundingClientRect().width).toBe(48);
		expect(closeButton.getBoundingClientRect().height).toBe(48);
		expect(dialog.getBoundingClientRect().width).toBeLessThanOrEqual(
			window.innerWidth - 32,
		);
	});

	it("keeps a small dialog at Material's 560px on a wide screen", async () => {
		const { innerHeight, innerWidth } = globalThis;
		try {
			await page.viewport(1920, 900);
			const view = render(
				<Dialog
					isOpen={true}
					label="Wide screen"
					onOpenChange={vi.fn()}
					size="sm"
				>
					Content
				</Dialog>,
			);
			expect(view.getByRole("dialog").getBoundingClientRect().width).toBe(560);
		} finally {
			await page.viewport(innerWidth, innerHeight);
		}
	});

	it("fits small screens without hiding the close action", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		try {
			await page.viewport(360, 640);
			const view = render(
				<Dialog
					isOpen={true}
					label="Mobile dialog"
					onOpenChange={vi.fn()}
					size="sm"
				>
					Content
				</Dialog>,
			);
			const dialog = view.getByRole("dialog", { name: "Mobile dialog" });
			const close = within(dialog).getByRole("button", {
				name: "Close dialog",
			});
			const dialogBounds = dialog.getBoundingClientRect();
			const closeBounds = close.getBoundingClientRect();
			expect(dialogBounds.width).toBeLessThanOrEqual(328);
			expect(closeBounds.right).toBeLessThanOrEqual(360);
			expect(closeBounds.top).toBeGreaterThanOrEqual(0);
		} finally {
			await page.viewport(width, height);
		}
	});

	it("uses a translucent scrim rather than obscuring the entire page", () => {
		const view = render(
			<Dialog isOpen={true} label="Scrim dialog" onOpenChange={vi.fn()}>
				Content
			</Dialog>,
		);
		const dialog = view.getByRole("dialog", { name: "Scrim dialog" });
		const overlay = dialog.previousElementSibling;
		if (!(overlay instanceof HTMLElement))
			throw new Error("Missing dialog scrim");
		overlay.style.setProperty("--md-sys-color-scrim", "black");
		expect(getComputedStyle(overlay).backgroundColor).toMatch(/0\.32/u);
	});

	it("restores focus to the parent dialog when a nested dialog closes", async () => {
		const user = userEvent.setup();
		const view = render(<NestedDialogs />);
		await user.click(view.getByRole("button", { name: "Open outer" }));
		const innerTrigger = view.getByRole("button", { name: "Open inner" });
		await user.click(innerTrigger);
		await waitFor(() =>
			expect(view.getByRole("dialog", { name: "Inner dialog" })).toBeVisible(),
		);

		await user.keyboard("{Escape}");
		await waitFor(() => expect(innerTrigger).toHaveFocus());
		expect(view.getByRole("dialog", { name: "Outer dialog" })).toBeVisible();
	});

	it("keeps long content scrollable without scrolling the actions away", async () => {
		const view = render(
			<Dialog
				buttons={<button type="button">Confirm</button>}
				isOpen={true}
				label="Long dialog"
				onOpenChange={vi.fn()}
			>
				<div style={{ height: "200vh" }}>Long content</div>
			</Dialog>,
		);
		const dialog = view.getByRole("dialog", { name: "Long dialog" });
		const body = view.getByText("Long content").parentElement;
		if (!body) throw new Error("Missing dialog body");
		expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
		expect(getComputedStyle(body).overflowY).toBe("auto");
		const confirm = within(dialog).getByRole("button", { name: "Confirm" });
		await waitFor(() => expect(confirm).toBeVisible());
		body.scrollTop = body.scrollHeight;
		expect(confirm.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			dialog.getBoundingClientRect().bottom,
		);
	});

	it("renders decorative icons for status variants", () => {
		const view = render(
			<Dialog
				isOpen={true}
				label="Warning"
				onOpenChange={vi.fn()}
				variant="warning"
			>
				Dialog content
			</Dialog>,
		);
		const icon = view
			.getByRole("dialog", { name: "Warning" })
			.querySelector("svg.lucide-triangle-alert");
		expect(icon).toHaveAttribute("aria-hidden", "true");
	});

	it("closes via the close button and honors a disabled close button", async () => {
		const user = userEvent.setup();
		const onOpenChange = vi.fn();
		const view = render(
			<Dialog
				closeButtonProps={{ disabled: true }}
				isOpen={true}
				label="Example dialog"
				onOpenChange={onOpenChange}
			>
				Dialog content
			</Dialog>,
		);
		const close = view.getByRole("button", { name: "Close dialog" });
		expect(close).toBeDisabled();
		await user.click(close);
		expect(onOpenChange).not.toHaveBeenCalled();

		view.rerender(
			<Dialog isOpen={true} label="Example dialog" onOpenChange={onOpenChange}>
				Dialog content
			</Dialog>,
		);
		await user.click(view.getByRole("button", { name: "Close dialog" }));
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});
});

const renderDialog = (message?: string) => (
	<Dialog
		buttons={<button type="button">Save</button>}
		footerMessage={message}
		isOpen={true}
		label="Edit"
		onOpenChange={vi.fn()}
	>
		Content
	</Dialog>
);

it("keeps the message area ready to announce without taking up space", () => {
	const view = render(renderDialog());
	const region = view.getByRole("dialog").querySelector("[aria-live]");
	const row = view.getByRole("button", { name: "Save" }).parentElement;
	const footer = row?.parentElement;
	if (!region || !row || !footer) throw new Error("Missing dialog footer");
	expect(getComputedStyle(region).display).not.toBe("none");
	expect(
		row.getBoundingClientRect().top - footer.getBoundingClientRect().top,
	).toBeCloseTo(8, 1);
	view.rerender(renderDialog("Enter a name"));
	expect(region).toBeInTheDocument();
	expect(region).toHaveTextContent("Enter a name");
});
