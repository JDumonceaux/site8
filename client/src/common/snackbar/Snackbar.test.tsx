import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hideSnackbar, showSnackbar } from "../../store/snackbarSlice";
import { store } from "../../store/store";
import Snackbar from "./Snackbar";
import { SnackbarVariants } from "./useSnackbar";

const renderSnackbar = (shouldShowCloseButton = true): void => {
	store.dispatch(
		showSnackbar({
			contents: "Place details saved",
			isOpen: true,
			showCloseButton: shouldShowCloseButton,
			variant: SnackbarVariants.INFO,
		}),
	);

	render(
		<Provider store={store}>
			<Snackbar />
		</Provider>,
	);
};

describe("Snackbar", () => {
	beforeEach(() => {
		store.dispatch(hideSnackbar());
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("auto-dismisses a message dispatched without a duration", () => {
		vi.useFakeTimers();
		renderSnackbar();

		act(() => {
			vi.advanceTimersByTime(SNACKBAR_DEFAULT_DURATION - 1);
		});
		expect(store.getState().snackbar.data?.isOpen).toBe(true);

		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(screen.getByTestId("snackbar")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});

	it("restarts the countdown for a new message", () => {
		vi.useFakeTimers();
		renderSnackbar();

		act(() => {
			vi.advanceTimersByTime(SNACKBAR_DEFAULT_DURATION - 1);
			store.dispatch(
				showSnackbar({
					contents: "Second message",
					isOpen: true,
					variant: SnackbarVariants.INFO,
				}),
			);
		});
		act(() => {
			vi.advanceTimersByTime(SNACKBAR_DEFAULT_DURATION - 1);
		});
		expect(store.getState().snackbar.data?.contents).toBe("Second message");
		expect(screen.getByTestId("snackbar")).toHaveAttribute(
			"aria-hidden",
			"false",
		);
	});

	it("uses the live-region status role and exposes copy and close actions", () => {
		renderSnackbar();

		const snackbar = screen.getByRole("status");
		expect(snackbar).toHaveAttribute("aria-live", "polite");
		expect(snackbar).toHaveAttribute("aria-atomic", "true");
		expect(
			screen.getByRole("button", { name: "Copy to clipboard" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Close notification" }),
		).toBeInTheDocument();
	});

	it("omits the close action when close is not enabled", () => {
		renderSnackbar(false);

		expect(
			screen.queryByRole("button", { name: "Close notification" }),
		).not.toBeInTheDocument();
	});

	it("closes with its close action", async () => {
		renderSnackbar();
		const user = userEvent.setup();

		await user.click(
			screen.getByRole("button", { name: "Close notification" }),
		);

		expect(screen.getByTestId("snackbar")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});

	it("closes immediately with Escape", async () => {
		renderSnackbar();
		const user = userEvent.setup();

		await user.keyboard("{Escape}");

		expect(screen.getByTestId("snackbar")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
	});
});
