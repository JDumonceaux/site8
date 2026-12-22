import { getUserFriendlyErrorMessage, logError } from "@lib/utils/errorHandler";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import MainErrorFallback from "./MainErrorFallback";

vi.mock("@lib/utils/errorHandler", () => ({
	getUserFriendlyErrorMessage: vi.fn(() => "Friendly message"),
	logError: vi.fn(),
}));

afterEach(() => {
	cleanup();
	vi.clearAllMocks();
});

const error = new Error("Internal details");

// The default retry reloads the page, which would end the test run, so every
// retry here supplies onRetry.
describe("MainErrorFallback", () => {
	it("shows the friendly message instead of the raw error", () => {
		render(<MainErrorFallback error={error} resetErrorBoundary={vi.fn()} />);
		expect(
			screen.getByRole("alertdialog", { name: "Oops! Something went wrong." }),
		).toHaveTextContent("Friendly message");
		expect(getUserFriendlyErrorMessage).toHaveBeenCalledWith(error);
		expect(screen.queryByText("Internal details")).not.toBeInTheDocument();
	});

	it("uses a supplied message as the accessible description", () => {
		render(
			<MainErrorFallback
				error={error}
				message="The database is offline."
				resetErrorBoundary={vi.fn()}
			/>,
		);
		expect(screen.getByRole("alertdialog")).toHaveAccessibleDescription(
			"The database is offline.",
		);
		expect(screen.queryByText("Friendly message")).not.toBeInTheDocument();
	});

	it("logs each error once", () => {
		const reset = vi.fn();
		const view = render(
			<MainErrorFallback error={error} resetErrorBoundary={reset} />,
		);
		view.rerender(
			<MainErrorFallback error={error} resetErrorBoundary={reset} />,
		);
		expect(logError).toHaveBeenCalledExactlyOnceWith(error, {
			componentName: "MainErrorFallback",
		});

		const nextError = new Error("Another failure");
		view.rerender(
			<MainErrorFallback error={nextError} resetErrorBoundary={reset} />,
		);
		expect(logError).toHaveBeenCalledTimes(2);
		expect(logError).toHaveBeenLastCalledWith(nextError, {
			componentName: "MainErrorFallback",
		});
	});

	it("runs the retry handler, then resets the error boundary", async () => {
		const onRetry = vi.fn();
		const reset = vi.fn();
		render(
			<MainErrorFallback
				error={error}
				onRetry={onRetry}
				resetErrorBoundary={reset}
			/>,
		);
		await userEvent.click(screen.getByRole("button", { name: "Retry" }));
		expect(onRetry).toHaveBeenCalledOnce();
		expect(reset).toHaveBeenCalledOnce();
		expect(onRetry).toHaveBeenCalledBefore(reset);
	});
});
