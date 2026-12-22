import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ConfirmationDialog from "./ConfirmationDialog";

afterEach(cleanup);

const renderDialog = (
	props: Partial<ComponentProps<typeof ConfirmationDialog>> = {},
): {
	onClose: ReturnType<typeof vi.fn>;
	onConfirm: ReturnType<typeof vi.fn>;
} => {
	const onClose = vi.fn();
	const onConfirm = vi.fn();
	render(
		<ConfirmationDialog
			confirmingLabel="Deleting…"
			isConfirming={false}
			isOpen={true}
			label="Delete record"
			onClose={onClose}
			onConfirm={onConfirm}
			{...props}
		>
			This cannot be undone.
		</ConfirmationDialog>,
	);
	return { onClose, onConfirm };
};

describe("ConfirmationDialog", () => {
	it("shows its label and content only while open", () => {
		renderDialog();
		expect(
			screen.getByRole("dialog", { name: "Delete record" }),
		).toHaveTextContent("This cannot be undone.");
		cleanup();
		renderDialog({ isOpen: false });
		expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
	});

	it("confirms without closing, leaving that to the caller", async () => {
		const { onClose, onConfirm } = renderDialog();
		await userEvent.click(screen.getByRole("button", { name: "Confirm" }));
		expect(onConfirm).toHaveBeenCalledOnce();
		expect(onClose).not.toHaveBeenCalled();
	});

	it("uses a custom confirm label", () => {
		renderDialog({ confirmLabel: "Delete" });
		expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled();
		expect(
			screen.queryByRole("button", { name: "Confirm" }),
		).not.toBeInTheDocument();
	});

	it.each(["Cancel", "Close dialog"])(
		"closes from the %s button",
		async (name) => {
			const { onClose, onConfirm } = renderDialog();
			await userEvent.click(screen.getByRole("button", { name }));
			expect(onClose).toHaveBeenCalledOnce();
			expect(onConfirm).not.toHaveBeenCalled();
		},
	);

	it("closes on Escape", async () => {
		const { onClose } = renderDialog();
		await userEvent.keyboard("{Escape}");
		expect(onClose).toHaveBeenCalledOnce();
	});

	it("blocks a second confirmation but still allows cancelling while confirming", () => {
		renderDialog({ isConfirming: true });
		expect(screen.getByRole("button", { name: "Deleting…" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
	});

	it("lets isConfirmDisabled override the confirming default", () => {
		renderDialog({ isConfirmDisabled: true });
		expect(screen.getByRole("button", { name: "Confirm" })).toBeDisabled();
		cleanup();
		renderDialog({ isConfirmDisabled: false, isConfirming: true });
		expect(screen.getByRole("button", { name: "Deleting…" })).toBeEnabled();
	});

	it("cannot be dismissed while locked", async () => {
		const { onClose } = renderDialog({ isConfirming: true, isLocked: true });
		expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Close dialog" })).toBeDisabled();
		await userEvent.keyboard("{Escape}");
		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByRole("dialog")).toHaveAttribute("data-state", "open");
	});
});
