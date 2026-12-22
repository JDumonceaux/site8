import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import StyledLink from "./StyledLink";

afterEach(cleanup);

describe("StyledLink", () => {
	it("links to its destination and forwards the name and ref", () => {
		const ref = createRef<HTMLAnchorElement>();
		render(
			<MemoryRouter>
				<StyledLink aria-label="All places" ref={ref} to="/places">
					Places
				</StyledLink>
			</MemoryRouter>,
		);
		const link = screen.getByRole("link", { name: "All places" });
		expect(link).toHaveAttribute("href", "/places");
		expect(ref.current).toBe(link);
	});

	it.each([
		[undefined, "rgb(25, 28, 26)"],
		["light", "rgb(25, 28, 26)"],
		["dark", "rgb(81, 90, 85)"],
	] as const)("colors the %s variant", (variant, color) => {
		const { container } = render(
			<MemoryRouter>
				<StyledLink to="/places" variant={variant}>
					Places
				</StyledLink>
			</MemoryRouter>,
		);
		container.style.setProperty("--md-sys-color-on-surface", "rgb(25, 28, 26)");
		container.style.setProperty(
			"--md-sys-color-on-surface-variant",
			"rgb(81, 90, 85)",
		);
		expect(getComputedStyle(screen.getByRole("link")).color).toBe(color);
	});
});
