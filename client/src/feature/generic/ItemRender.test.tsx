import type { MenuItem } from "@site8/shared";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import ItemRender from "./ItemRender";

afterEach(cleanup);

const makeItem = (overrides: Partial<MenuItem> = {}): MenuItem => ({
	id: 1,
	label: "Hooks",
	title: "Hooks",
	type: "page",
	url: "/react/hooks",
	...overrides,
});

const renderRow = (props: Partial<ComponentProps<typeof ItemRender>>): void => {
	render(
		<MemoryRouter initialEntries={["/react/hooks"]}>
			<ItemRender item={makeItem()} level={0} {...props} />
		</MemoryRouter>,
	);
};

describe("ItemRender", () => {
	it("links to a page and marks the one that is open", () => {
		renderRow({});
		const link = screen.getByRole("link", { name: "Hooks" });

		expect(link).toHaveAttribute("href", "/react/hooks");
		expect(link).toHaveAttribute("aria-current", "page");
	});

	it("does not mark a parent page as open", () => {
		renderRow({ item: makeItem({ title: "React", url: "/react" }) });

		expect(screen.getByRole("link", { name: "React" })).not.toHaveAttribute(
			"aria-current",
		);
	});

	it("expands a row that has children instead of following its link", async () => {
		const item = makeItem({ type: "menu" });
		const onToggle = vi.fn<(toggled: MenuItem) => void>();
		renderRow({ hasChildren: true, item, onToggle });
		const button = screen.getByRole("button", { name: "Hooks" });
		await userEvent.click(button);

		expect(button).toHaveAttribute("aria-expanded", "false");
		expect(onToggle).toHaveBeenCalledExactlyOnceWith(item);
		expect(screen.queryByRole("link")).toBeNull();
	});

	it.each([
		["a page without an address", makeItem({ url: "" })],
		["a heading", makeItem({ type: "root" })],
	])("shows %s as plain text", (_name, item) => {
		renderRow({ item });

		expect(screen.getByText("Hooks")).toBeVisible();
		expect(screen.queryByRole("link")).toBeNull();
		expect(screen.queryByRole("button")).toBeNull();
	});
});
