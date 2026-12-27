import Dialog from "@common/dialog/Dialog";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hideSnackbar, showSnackbar } from "../../store/snackbarSlice";
import { store } from "../../store/store";
import Snackbar from "./Snackbar";
import "../../styles/main.css";

const MESSAGE = {
	contents: "Save failed",
	isOpen: true,
	showCloseButton: true,
} as const;

const show = (): void => {
	act(() => {
		store.dispatch(showSnackbar(MESSAGE));
	});
};

afterEach(() => {
	store.dispatch(hideSnackbar());
});

describe("Snackbar layer", () => {
	it("shows above an open dialog and closes without closing the dialog", async () => {
		const onOpenChange = vi.fn();
		render(
			<Provider store={store}>
				<Snackbar />
				<Dialog
					fullScreenOnCompact={true}
					isOpen={true}
					label="Edit place"
					onOpenChange={onOpenChange}
				>
					<div style={{ height: 3000 }}>Form</div>
				</Dialog>
			</Provider>,
		);
		show();
		const close = screen.getByRole("button", { name: "Close notification" });
		await waitFor(() => {
			const { height, left, top, width } = close.getBoundingClientRect();
			const topmost = document.elementFromPoint(
				left + width / 2,
				top + height / 2,
			);
			expect(close.contains(topmost)).toBe(true);
		});
		await userEvent.click(close);

		expect(store.getState().snackbar.data).toBeNull();
		expect(onOpenChange).not.toHaveBeenCalled();
		// The dialog is fully transparent when its fade-in starts.
		await waitFor(() => {
			expect(screen.getByRole("dialog")).toBeVisible();
		});
	});

	it("keeps the message while fading out, then clears it", async () => {
		render(
			<Provider store={store}>
				<Snackbar />
			</Provider>,
		);
		show();
		const snackbar = screen.getByTestId("snackbar");
		await waitFor(() => {
			expect(getComputedStyle(snackbar).opacity).toBe("1");
		});
		act(() => {
			store.dispatch(hideSnackbar());
		});

		expect(snackbar).toHaveTextContent("Save failed");
		expect(snackbar).toHaveAttribute("inert");
		await waitFor(() => {
			expect(snackbar).toHaveTextContent("");
			expect(snackbar.textContent).toBe("");
		});
	});
});
