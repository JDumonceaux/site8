import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Items from "./Items";

afterEach(cleanup);

const ITEMS = [
	{
		currentFolder: "2026/art",
		isMatched: true,
		seq: 0,
		src: "/images/2026/art/a & b.jpg",
		title: "Sunset",
	},
	{
		currentFolder: "sort",
		isMatched: false,
		seq: 1,
		src: "/images/sort/b.jpg",
		title: "Harbor",
	},
];

const renderItems = (
	props: Partial<ComponentProps<typeof Items>> = {},
): HTMLElement =>
	render(
		<Items
			items={ITEMS}
			onCardDragStart={vi.fn()}
			onCardEdit={vi.fn()}
			onCardSelect={vi.fn()}
			selectedSrcs={new Set<string>()}
			{...props}
		/>,
	).container;

describe("Items", () => {
	it("shows a small version of each image", () => {
		const image = renderItems().querySelector("img");

		expect(image?.getAttribute("src")).toMatch(
			/\/api\/images\/thumbnail\?src=%2Fimages%2F2026%2Fart%2Fa%20%26%20b\.jpg$/u,
		);
	});

	it("shows the original when there is no small version", () => {
		const image = renderItems().querySelector("img");
		if (!image) throw new Error("No image");
		fireEvent.error(image);

		expect(image).toHaveAttribute("src", "/images/2026/art/a & b.jpg");
	});

	it("marks only the selected image", () => {
		renderItems({ selectedSrcs: new Set(["/images/sort/b.jpg"]) });

		expect(
			screen.getByRole("button", { name: "Select Harbor" }),
		).toHaveAttribute("aria-pressed", "true");
		expect(
			screen.getByRole("button", { name: "Select Sunset" }),
		).toHaveAttribute("aria-pressed", "false");
	});

	it("selects and edits the image that was clicked", () => {
		const onCardEdit = vi.fn();
		const onCardSelect = vi.fn();
		renderItems({ onCardEdit, onCardSelect });
		fireEvent.click(screen.getByRole("button", { name: "Select Harbor" }));
		fireEvent.click(screen.getByRole("button", { name: "Edit Harbor" }));

		expect(onCardSelect).toHaveBeenCalledExactlyOnceWith("/images/sort/b.jpg");
		expect(onCardEdit).toHaveBeenCalledExactlyOnceWith(ITEMS[1]);
	});
});
