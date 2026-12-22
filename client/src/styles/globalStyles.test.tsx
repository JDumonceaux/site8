import Layout from "@common/layout/Layout";
import { render, screen } from "@testing-library/react";
import styled from "styled-components";
import { emulateMedia } from "../test/displayModes";
import "./reset.css";
import "./theme.css";
import "./main.css";

const StyledLink = styled.a`
	color: rgb(1, 2, 3);
	text-decoration: underline;
`;

describe("global styles", () => {
	it("lets component styles override the base link styles", () => {
		render(<StyledLink href="#styled">Styled</StyledLink>);
		const style = getComputedStyle(screen.getByRole("link"));
		expect(style.color).toBe("rgb(1, 2, 3)");
		expect(style.textDecorationLine).toBe("underline");
	});

	it("still styles plain links", () => {
		render(<a href="#plain">Plain</a>);
		expect(getComputedStyle(screen.getByRole("link")).textDecorationLine).toBe(
			"none",
		);
	});

	it.each([
		["checkbox", "solid"],
		["radio", "solid"],
		["text", "none"],
	])("gives a focused native %s input a %s outline", (type, outline) => {
		render(<input aria-label="Field" type={type} />);
		const input = screen.getByLabelText("Field");
		input.focus();
		expect(input.matches(":focus-visible")).toBe(true);
		expect(getComputedStyle(input).outlineStyle).toBe(outline);
	});

	it("gives native checkboxes the theme accent color", () => {
		render(
			<>
				<input aria-label="Field" type="checkbox" />
				<a href="#primary">Primary</a>
			</>,
		);
		expect(getComputedStyle(screen.getByLabelText("Field")).accentColor).toBe(
			getComputedStyle(screen.getByRole("link")).color,
		);
	});

	it("keeps focused elements clear of a fixed footer", () => {
		render(
			<Layout.Main hasFooter={true}>
				<div style={{ paddingBlock: 3000 }}>
					<button type="button">Target</button>
				</div>
				<Layout.Footer>Footer</Layout.Footer>
			</Layout.Main>,
		);
		const button = screen.getByRole("button");
		button.scrollIntoView({ block: "end" });
		expect(button.getBoundingClientRect().bottom).toBeLessThanOrEqual(
			screen.getByTestId("footer").getBoundingClientRect().top,
		);
	});

	it("leaves the page footer out of print", async () => {
		render(
			<Layout.Main hasFooter={true}>
				<Layout.Footer>Footer</Layout.Footer>
			</Layout.Main>,
		);
		const footer = screen.getByTestId("footer");
		expect(footer).toBeVisible();
		await emulateMedia({}, "print");
		expect(footer).not.toBeVisible();
		await emulateMedia({});
	});

	it("keeps focused elements clear of the sticky app bar", () => {
		render(
			<div style={{ paddingBlock: 3000 }}>
				<button type="button">Target</button>
			</div>,
		);
		const button = screen.getByRole("button");
		button.scrollIntoView();
		expect(button.getBoundingClientRect().top).toBeCloseTo(64, 0);
	});
});
