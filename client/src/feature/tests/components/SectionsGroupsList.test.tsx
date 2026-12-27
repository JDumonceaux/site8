import type { TestsSection } from "@site8/shared";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
	it("stays highlighted while dragging over the text of a group", () => {
		render(
			<>
				<style>{":root { --md-sys-color-primary: rgb(1, 2, 3); }"}</style>
				<SectionsGroupsList sections={sections} />
			</>,
		);
		const button = screen.getByRole("button", { name: "Forms 1 item" });
		const row = screen
			.getAllByRole("listitem")
			.findLast((item) => item.contains(button));
		if (!row) throw new Error("Missing group row");
		const getBorder = (): string => getComputedStyle(row).borderTopColor;

		fireEvent.dragEnter(row);
		fireEvent.dragEnter(button);
		fireEvent.dragLeave(row, { relatedTarget: button });
		expect(getBorder()).toBe("rgb(1, 2, 3)");

		fireEvent.dragLeave(button, { relatedTarget: document.body });
		expect(getBorder()).toBe("rgba(0, 0, 0, 0)");
	});

	it.each(["Accessibility (WCAG) 0 items", "Forms 1 item", "Hooks 12 items"])(
		"names the group button %s",
		(name) => {
			render(<SectionsGroupsList sections={sections} />);

			expect(screen.getByRole("button", { name })).toBeInTheDocument();
		},
	);
});
