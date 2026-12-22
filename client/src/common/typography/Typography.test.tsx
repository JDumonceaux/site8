import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Paragraph, SectionHeading } from "./Typography";

afterEach(cleanup);

describe("Typography", () => {
	it("exposes a section heading as a level 2 heading", () => {
		render(<SectionHeading>Burials</SectionHeading>);
		expect(
			screen.getByRole("heading", { level: 2, name: "Burials" }),
		).toBeVisible();
	});

	it("renders a paragraph without a heading role", () => {
		render(<Paragraph>Body text</Paragraph>);
		expect(screen.getByText("Body text")).toBeVisible();
		expect(screen.queryByRole("heading")).not.toBeInTheDocument();
	});
});
