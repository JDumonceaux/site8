import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DataState from "./DataState";

describe("DataState", () => {
	it("renders loading state when loading", () => {
		const { getByText } = render(
			<DataState isLoading={true}>
				<div>Loaded content</div>
			</DataState>,
		);

		expect(getByText("Loading…")).toBeInTheDocument();
	});

	it("announces loading as a status, without adding a page heading", () => {
		const { getByRole, queryByRole } = render(<DataState isLoading={true} />);

		expect(getByRole("status")).toHaveTextContent("Loading…");
		expect(queryByRole("heading")).not.toBeInTheDocument();
	});

	it("renders the supplied error message when errored", () => {
		const { getByText } = render(
			<DataState errorMessage="Unable to load people" isError={true}>
				<div>Loaded content</div>
			</DataState>,
		);

		expect(getByText("Unable to load people")).toBeInTheDocument();
	});

	it("renders the supplied empty message when data is empty", () => {
		const { getByText } = render(
			<DataState emptyMessage="No people found" isEmpty={true}>
				<div>Loaded content</div>
			</DataState>,
		);

		expect(getByText("No people found")).toBeInTheDocument();
	});

	it("renders the default error message when none is supplied", () => {
		const { getByText } = render(<DataState isError={true} />);

		expect(getByText("Failed to load data.")).toBeInTheDocument();
	});

	it("explains why loading failed", () => {
		const { getByRole } = render(
			<DataState
				error={new Error("Request timeout after 10000ms")}
				errorMessage="Unable to load people."
				isError={true}
			/>,
		);

		expect(getByRole("alert")).toHaveTextContent(
			"Unable to load people. Request timed out. Please try again.",
		);
	});

	it("renders the default empty message when none is supplied", () => {
		const { getByText } = render(<DataState isEmpty={true} />);

		expect(getByText("No data")).toBeInTheDocument();
	});

	it("renders children when ready", () => {
		const { getByText } = render(
			<DataState>
				<div>Loaded content</div>
			</DataState>,
		);

		expect(getByText("Loaded content")).toBeInTheDocument();
	});

	it("uses a neutral tone for empty instructions and reserves the error tone for failures", () => {
		const view = render(
			<DataState emptyMessage="Apply filters to begin" isEmpty={true} />,
		);
		view.container.style.setProperty(
			"--md-sys-color-on-surface-variant",
			"rgb(81, 90, 85)",
		);
		view.container.style.setProperty(
			"--md-sys-color-error",
			"rgb(186, 26, 26)",
		);
		expect(
			getComputedStyle(view.getByText("Apply filters to begin")).color,
		).toBe("rgb(81, 90, 85)");
		view.rerender(<DataState errorMessage="Loading failed" isError={true} />);
		expect(getComputedStyle(view.getByText("Loading failed")).color).toBe(
			"rgb(186, 26, 26)",
		);
	});

	it("offers a retry action on error only when onRetry is provided", () => {
		const onRetry = vi.fn();
		const view = render(<DataState isError={true} />);
		expect(view.queryByRole("button", { name: "Retry" })).toBeNull();
		view.rerender(<DataState isError={true} onRetry={onRetry} />);
		fireEvent.click(view.getByRole("button", { name: "Retry" }));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});
});
