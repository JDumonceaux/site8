import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { NewBadge } from ".";

afterEach(cleanup);

it("labels an item as new and forwards span properties", () => {
	render(<NewBadge className="custom" title="Added today" />);
	const badge = screen.getByText("New");
	expect(badge).toHaveClass("custom");
	expect(badge).toHaveAttribute("title", "Added today");
});
