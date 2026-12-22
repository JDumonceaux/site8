import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import TextLink from "./TextLink";

afterEach(cleanup);

const CurrentPath = (): React.JSX.Element => (
	<output>{useLocation().pathname}</output>
);

describe("TextLink", () => {
	it("navigates within the app when given a route", async () => {
		render(
			<MemoryRouter>
				<TextLink href="https://example.com" text="Person" to="/person/1" />
				<CurrentPath />
			</MemoryRouter>,
		);
		const link = screen.getByRole("link", { name: "Person" });
		expect(link).toHaveAttribute("href", "/person/1");
		await userEvent.click(link);
		expect(screen.getByRole("status")).toHaveTextContent("/person/1");
	});

	it("renders a plain anchor for an external address", () => {
		render(<TextLink href="https://example.com" text="Source" />);
		const link = screen.getByRole("link", { name: "Source" });
		expect(link).toHaveAttribute("href", "https://example.com");
		expect(link).not.toHaveAttribute("target");
		expect(link).not.toHaveAttribute("rel");
	});

	it("protects the opener only when opening a new tab", () => {
		const { rerender } = render(
			<TextLink href="https://example.com" target="_blank" text="Source" />,
		);
		const link = screen.getByRole("link", { name: "Source" });
		expect(link).toHaveAttribute("target", "_blank");
		expect(link).toHaveAttribute("rel", "noopener noreferrer");

		rerender(
			<TextLink href="https://example.com" target="_self" text="Source" />,
		);
		expect(link).toHaveAttribute("target", "_self");
		expect(link).not.toHaveAttribute("rel");
	});

	it("acts as a button when there is no destination", async () => {
		const onClick = vi.fn();
		render(<TextLink onClick={onClick} text="Show more" />);
		await userEvent.click(screen.getByRole("button", { name: "Show more" }));
		expect(onClick).toHaveBeenCalledOnce();
	});

	it("does not call the click handler when disabled", async () => {
		const onClick = vi.fn();
		render(<TextLink isDisabled={true} onClick={onClick} text="Show more" />);
		const button = screen.getByRole("button", { name: "Show more" });
		await userEvent.click(button);
		expect(onClick).not.toHaveBeenCalled();
		expect(getComputedStyle(button).cursor).toBe("not-allowed");
	});

	it.each(["{Enter}", " "])(
		"can be reached and activated by keyboard with %j",
		async (key) => {
			const onClick = vi.fn();
			render(<TextLink onClick={onClick} text="Show more" />);
			await userEvent.tab();
			expect(screen.getByRole("button", { name: "Show more" })).toHaveFocus();
			await userEvent.keyboard(key);
			expect(onClick).toHaveBeenCalledOnce();
		},
	);

	it("does not navigate to a route when disabled", async () => {
		const onClick = vi.fn();
		render(
			<MemoryRouter>
				<TextLink
					isDisabled={true}
					onClick={onClick}
					text="Person"
					to="/person/1"
				/>
				<CurrentPath />
			</MemoryRouter>,
		);
		const link = screen.getByRole("link", { name: "Person" });
		expect(link).toHaveAttribute("aria-disabled", "true");
		expect(link).not.toHaveAttribute("href");
		await userEvent.click(link);
		expect(onClick).not.toHaveBeenCalled();
		expect(screen.getByRole("status").textContent).toBe("/");
	});

	it("has no external address to follow when disabled", () => {
		render(
			<TextLink
				href="https://example.com"
				isDisabled={true}
				target="_blank"
				text="Source"
			/>,
		);
		const link = screen.getByRole("link", { name: "Source" });
		expect(link).toHaveAttribute("aria-disabled", "true");
		expect(link).not.toHaveAttribute("href");
	});

	it("shows the optional icon and tooltip", () => {
		render(
			<TextLink
				href="https://example.com"
				icon="icon-source"
				text="Source"
				tooltip="Open the source"
			/>,
		);
		const link = screen.getByRole("link", { name: "Source" });
		expect(link).toHaveAttribute("title", "Open the source");
		expect(link.querySelector("i")).toHaveClass("icon-source");
	});
});
