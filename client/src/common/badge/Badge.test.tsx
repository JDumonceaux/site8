import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Badge from "./Badge";

describe("Badge", () => {
	it("renders an accessible 6px notification dot using the error color", () => {
		render(
			<div>
				<style>{`div { --md-sys-color-error: rgb(180, 0, 0); }`}</style>
				<Badge />
			</div>,
		);
		const badge = screen.getByRole("img", { name: "New notification" });
		const style = globalThis.getComputedStyle(badge);

		expect(badge).toBeEmptyDOMElement();
		expect(style.width).toBe("6px");
		expect(style.height).toBe("6px");
		expect(style.backgroundColor).toBe("rgb(180, 0, 0)");
	});

	it("renders a large count and keeps its full accessible value when capped", () => {
		const { rerender } = render(<Badge variant="large">{9}</Badge>);
		const badge = screen.getByRole("img", { name: "9" });
		expect(badge).toHaveTextContent("9");
		expect(globalThis.getComputedStyle(badge).width).toBe("16px");
		expect(globalThis.getComputedStyle(badge).height).toBe("16px");

		rerender(<Badge variant="large">{999}</Badge>);
		expect(screen.getByRole("img", { name: "999" })).toHaveTextContent("999");
		rerender(<Badge variant="large">{1000}</Badge>);
		expect(screen.getByRole("img", { name: "1000" })).toHaveTextContent("999+");
	});

	it("truncates long text visually while preserving its accessible name", () => {
		render(<Badge variant="large">Updates</Badge>);
		expect(screen.getByRole("img", { name: "Updates" })).toHaveTextContent(
			"Upd…",
		);
	});

	it("supports a contextual label and decorative badges", () => {
		render(
			<>
				<Badge aria-label="3 unread messages" variant="large">
					{3}
				</Badge>
				<Badge aria-hidden="true" data-testid="decorative" />
				<span id="badge-label">Unread updates</span>
				<Badge aria-labelledby="badge-label" />
			</>,
		);
		expect(
			screen.getByRole("img", { name: "3 unread messages" }),
		).toBeVisible();
		expect(screen.getByTestId("decorative")).toHaveAttribute(
			"aria-hidden",
			"true",
		);
		expect(screen.getByRole("img", { name: "Unread updates" })).toBeVisible();
	});

	it("preserves colored and empty swatches", () => {
		render(
			<>
				<Badge aria-label="Color 1" color="red" size={11} variant="swatch" />
				<Badge aria-label="No color" size={11} variant="swatch" />
			</>,
		);
		const colored = globalThis.getComputedStyle(
			screen.getByRole("img", { name: "Color 1" }),
		);
		const empty = globalThis.getComputedStyle(
			screen.getByRole("img", { name: "No color" }),
		);
		expect(colored.width).toBe("11px");
		expect(colored.backgroundColor).toBe("rgb(255, 0, 0)");
		expect(empty.width).toBe("11px");
		expect(empty.backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});
});
