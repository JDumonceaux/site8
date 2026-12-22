import { logError } from "@lib/utils/errorHandler";
import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hideSnackbar, showSnackbar } from "../../store/snackbarSlice";
import { store } from "../../store/store";
import Snackbar from "./Snackbar";

vi.mock("@lib/utils/errorHandler", { spy: true });

afterEach(() => {
	cleanup();
	store.dispatch(hideSnackbar());
	vi.useRealTimers();
	vi.restoreAllMocks();
});

const renderSnackbar = (contents: ReactNode, openDurationMs?: number): void => {
	store.dispatch(showSnackbar({ contents, isOpen: true, openDurationMs }));
	render(
		<Provider store={store}>
			<Snackbar />
		</Provider>,
	);
};

const clickCopy = async (): Promise<void> => {
	await act(async () => {
		fireEvent.click(screen.getByRole("button", { name: "Copy to clipboard" }));
	});
};

describe("Snackbar copy", () => {
	it("copies the message and confirms it for a moment", async () => {
		vi.useFakeTimers();
		const writeText = vi
			.spyOn(navigator.clipboard, "writeText")
			.mockResolvedValue();
		renderSnackbar("Place saved");
		await clickCopy();
		expect(writeText).toHaveBeenCalledExactlyOnceWith("Place saved");
		expect(screen.getByRole("button", { name: "Copied!" })).toBeVisible();
		act(() => {
			vi.advanceTimersByTime(1500);
		});
		expect(
			screen.getByRole("button", { name: "Copy to clipboard" }),
		).toBeVisible();
	});

	it("logs a failed copy without confirming it", async () => {
		const error = new Error("Denied");
		vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(error);
		vi.mocked(logError).mockImplementation(() => undefined);
		renderSnackbar("Place saved");
		await clickCopy();
		expect(logError).toHaveBeenCalledWith(error, {
			action: "copy",
			componentName: "Snackbar",
		});
		expect(
			screen.queryByRole("button", { name: "Copied!" }),
		).not.toBeInTheDocument();
	});

	it("offers no copy action for contents that are not text", () => {
		renderSnackbar(<strong>Saved</strong>);
		expect(screen.getByText("Saved")).toBeVisible();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});

	it("stays open when the duration is zero", () => {
		vi.useFakeTimers();
		renderSnackbar("Place saved", 0);
		act(() => {
			vi.advanceTimersByTime(600_000);
		});
		expect(screen.getByRole("status")).toHaveAttribute("aria-hidden", "false");
	});
});
