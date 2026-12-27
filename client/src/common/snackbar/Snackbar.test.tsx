import { SNACKBAR_DEFAULT_DURATION } from "@lib/utils/constants";
import { act, fireEvent, render, screen } from "@testing-library/react";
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

const isOpen = (): boolean => store.getState().snackbar.data?.isOpen === true;
const wait = (duration: number): void => {
	act(() => {
		vi.advanceTimersByTime(duration);
	});
};

describe("Snackbar in use", () => {
	beforeEach(() => {
		store.dispatch(hideSnackbar());
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("stays open while pointed at, then counts down again", () => {
		vi.useFakeTimers();
		renderSnackbar();
		const snackbar = screen.getByTestId("snackbar");
		fireEvent.pointerEnter(snackbar);
		wait(SNACKBAR_DEFAULT_DURATION * 2);
		expect(isOpen()).toBe(true);
		fireEvent.pointerLeave(snackbar);
		wait(SNACKBAR_DEFAULT_DURATION - 1);
		expect(isOpen()).toBe(true);
		wait(1);
		expect(isOpen()).toBe(false);
	});

	it("stays open while a keyboard user is on its buttons", async () => {
		renderSnackbar();
		await userEvent.tab();
		vi.useFakeTimers();
		const copy = screen.getByRole("button", { name: "Copy to clipboard" });
		expect(copy).toHaveFocus();
		wait(SNACKBAR_DEFAULT_DURATION * 2);
		expect(isOpen()).toBe(true);
		act(() => {
			copy.blur();
		});
		wait(SNACKBAR_DEFAULT_DURATION);
		expect(isOpen()).toBe(false);
	});

	it("counts down for the next message after closing while pointed at", async () => {
		renderSnackbar();
		await userEvent.click(
			screen.getByRole("button", { name: "Close notification" }),
		);
		vi.useFakeTimers();
		act(() => {
			store.dispatch(showSnackbar({ contents: "Next", isOpen: true }));
		});
		wait(SNACKBAR_DEFAULT_DURATION);
		expect(isOpen()).toBe(false);
	});

	it("returns focus to where it was when it closes", async () => {
		render(<input aria-label="Name" />);
		renderSnackbar();
		const field = screen.getByRole("textbox", { name: "Name" });
		field.focus();
		await userEvent.tab();
		expect(
			screen.getByRole("button", { name: "Copy to clipboard" }),
		).toHaveFocus();
		await userEvent.keyboard("{Escape}");
		expect(field).toHaveFocus();
	});

	it("leaves focus alone when it has already moved on", async () => {
		render(<input aria-label="Name" />);
		renderSnackbar();
		screen.getByRole("textbox", { name: "Name" }).focus();
		await userEvent.tab();
		await userEvent.click(document.body);
		act(() => {
			store.dispatch(hideSnackbar());
		});
		expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveFocus();
	});
});
