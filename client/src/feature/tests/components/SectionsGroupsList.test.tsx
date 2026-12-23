import type { TestsSection } from "@site8/shared";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SectionsGroupsList from "./SectionsGroupsList";

afterEach(cleanup);

const sections: TestsSection[] = [
	{
		groups: [
			{ id: 1, itemCount: 0, name: "Accessibility (WCAG)" },
			{ id: 2, itemCount: 1, name: "Forms" },
			{ id: 3, itemCount: 12, name: "Hooks" },
		],
		id: 1,
		name: "React",
	},
];

describe("SectionsGroupsList", () => {
	it.each([
		"Accessibility (WCAG), 0 items",
		"Forms, 1 item",
		"Hooks, 12 items",
	])("names the group button %s", (name) => {
		render(<SectionsGroupsList sections={sections} />);

		expect(screen.getByRole("button", { name })).toBeInTheDocument();
	});
});
