import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, createRef } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import StyledNavLink from "./StyledNavLink";

afterEach(cleanup);

const renderNavLink = (
	path: string,
	props: Partial<ComponentProps<typeof StyledNavLink>> = {},
): HTMLElement => {
	const { container } = render(
		<MemoryRouter initialEntries={[path]}>
			<StyledNavLink to="/places" {...props}>
				Places
			</StyledNavLink>
		</MemoryRouter>,
	);
	container.style.setProperty("--md-sys-color-on-surface", "rgb(25, 28, 26)");
	container.style.setProperty(
		"--md-sys-color-on-surface-variant",
		"rgb(81, 90, 85)",
	);
	return screen.getByRole("link");
};

describe("StyledNavLink", () => {
	it("becomes the current page after navigating to it", async () => {
		const link = renderNavLink("/");
		expect(link).not.toHaveAttribute("aria-current");
		await userEvent.click(link);
		expect(link).toHaveAttribute("aria-current", "page");
		expect(link).toHaveStyle({ fontWeight: "700" });
	});

	it("matches nested pages unless end is set", () => {
		expect(renderNavLink("/places/1")).toHaveAttribute("aria-current", "page");
		cleanup();
		expect(renderNavLink("/places/1", { end: true })).not.toHaveAttribute(
			"aria-current",
		);
	});

	it("forwards the accessible name and ref", () => {
		const ref = createRef<HTMLAnchorElement>();
		const link = renderNavLink("/", { "aria-label": "All places", ref });
		expect(link).toHaveAccessibleName("All places");
		expect(ref.current).toBe(link);
	});

	it.each([
		[undefined, "rgb(25, 28, 26)"],
		["light", "rgb(25, 28, 26)"],
		["dark", "rgb(81, 90, 85)"],
	] as const)("colors the %s variant", (variant, color) => {
		expect(getComputedStyle(renderNavLink("/", { variant })).color).toBe(color);
	});
});
