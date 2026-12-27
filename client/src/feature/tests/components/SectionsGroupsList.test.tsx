import type { TestsSection } from "@site8/shared";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import SectionsGroupsList from "./SectionsGroupsList";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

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

const dropOnForms = (text: string): ReturnType<typeof vi.fn> => {
	const onMoveItem = vi.fn();
	render(<SectionsGroupsList onMoveItem={onMoveItem} sections={sections} />);
	const dataTransfer = new DataTransfer();
	dataTransfer.setData("application/json", text);
	// A native event: fireEvent.drop would pass on an empty DataTransfer.
	fireEvent(
		screen.getByRole("button", { name: "Forms 1 item" }),
		new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }),
	);
	return onMoveItem;
};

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

	it("scrolls to the group, or to its section when the group is not listed", () => {
		const scrolled: string[] = [];
		vi.spyOn(Element.prototype, "scrollIntoView").mockImplementation(
			function scrollIntoView(this: Element) {
				scrolled.push(this.id);
			},
		);
		render(
			<>
				<div id="tests-section-1" />
				<div id="tests-group-2" />
				<SectionsGroupsList sections={sections} />
			</>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Forms 1 item" }));
		fireEvent.click(screen.getByRole("button", { name: "Hooks 12 items" }));

		expect(scrolled).toStrictEqual(["tests-group-2", "tests-section-1"]);
	});

	it("moves a test dropped on another group", () => {
		const onMoveItem = dropOnForms('{"currentGroupId":1,"itemId":7}');

		expect(onMoveItem).toHaveBeenCalledExactlyOnceWith(7, 2, 1);
	});

	it.each([
		["the same group", '{"currentGroupId":2,"itemId":7}'],
		["text that is not JSON", "hello"],
		["an empty drop", ""],
		["JSON without a group", '{"itemId":7}'],
		["IDs that are not numbers", '{"currentGroupId":"1","itemId":"7"}'],
	])("ignores %s", (_name, text) => {
		expect(dropOnForms(text)).not.toHaveBeenCalled();
	});

	it.each(["Accessibility (WCAG) 0 items", "Forms 1 item", "Hooks 12 items"])(
		"names the group button %s",
		(name) => {
			render(<SectionsGroupsList sections={sections} />);

			expect(screen.getByRole("button", { name })).toBeInTheDocument();
		},
	);
});
