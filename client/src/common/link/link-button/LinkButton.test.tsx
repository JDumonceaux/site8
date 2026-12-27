import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { type ComponentProps, createRef } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import LinkButton from "./LinkButton";
import "@styles/theme.css";

afterEach(cleanup);

const CurrentPath = (): React.JSX.Element => (
	<output>{useLocation().pathname}</output>
);

const renderLink = (
	props: Partial<ComponentProps<typeof LinkButton>> = {},
): HTMLElement => {
	render(
		<MemoryRouter>
			<LinkButton to="/person/1" {...props}>
				View
			</LinkButton>
			<CurrentPath />
		</MemoryRouter>,
	);
	return screen.getByRole("link");
};

describe("LinkButton", () => {
	it("navigates to its destination", async () => {
		const link = renderLink();
		expect(link).toHaveAttribute("href", "/person/1");
		await userEvent.click(link);
		expect(screen.getByRole("status")).toHaveTextContent("/person/1");
	});

	it("looks like a button", () => {
		const link = renderLink();
		const { height, width } = link.getBoundingClientRect();
		expect(height).toBe(40);
		expect(width).toBeLessThan(200);
		expect(getComputedStyle(link).textDecorationLine).toBe("none");
	});

	it("protects the opener when opening a new tab", () => {
		expect(renderLink({ target: "_blank" })).toHaveAttribute(
			"rel",
			"noopener noreferrer",
		);
	});

	it("adds a custom rel to the new tab protection", () => {
		expect(renderLink({ rel: "external", target: "_blank" })).toHaveAttribute(
			"rel",
			"noopener noreferrer external",
		);
	});

	it("leaves rel as given when staying in the same tab", () => {
		expect(renderLink()).not.toHaveAttribute("rel");
		cleanup();
		expect(renderLink({ rel: "nofollow" })).toHaveAttribute("rel", "nofollow");
	});

	it("forwards the accessible name and ref", () => {
		const ref = createRef<HTMLAnchorElement>();
		const link = renderLink({ "aria-label": "View Jane Doe", ref });
		expect(link).toHaveAccessibleName("View Jane Doe");
		expect(ref.current).toBe(link);
	});
});

const renderLinkButton = (
	props: Partial<ComponentProps<typeof LinkButton>>,
) => (
	<MemoryRouter>
		<LinkButton to="/person/1" {...props}>
			View
		</LinkButton>
	</MemoryRouter>
);

it("changes size, emphasis and destination when its props change", () => {
	const view = render(renderLinkButton({}));
	const link = screen.getByRole("link");
	const { backgroundColor } = getComputedStyle(link);
	view.rerender(renderLinkButton({}));
	expect(getComputedStyle(link).backgroundColor).toBe(backgroundColor);
	view.rerender(
		renderLinkButton({ size: "md", to: "/person/2", variant: "text" }),
	);
	expect(link).toHaveAttribute("href", "/person/2");
	expect(link.getBoundingClientRect().height).toBe(56);
	expect(getComputedStyle(link).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	expect(backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
});
