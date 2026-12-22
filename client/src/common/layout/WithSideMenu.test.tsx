import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { page } from "vitest/browser";
import WithSideMenu from "./WithSideMenu";

const { innerHeight, innerWidth } = globalThis;

afterEach(async () => {
	cleanup();
	await page.viewport(innerWidth, innerHeight);
});

const renderPage = (): void => {
	render(
		<WithSideMenu menu={<nav aria-label="Topics">Menu items</nav>}>
			<div style={{ height: 3000 }}>Page content</div>
		</WithSideMenu>,
	);
};

it("shows the menu once, without adding a landmark around it", () => {
	renderPage();
	expect(screen.getByRole("navigation", { name: "Topics" })).toBeVisible();
	expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
});

it("puts the menu beside the content from 840px", async () => {
	await page.viewport(840, 700);
	renderPage();
	const menu = screen.getByTestId("side-menu");
	const content = screen.getByText("Page content");
	expect(menu.getBoundingClientRect().width).toBe(256);
	expect(content.getBoundingClientRect().left).toBeGreaterThanOrEqual(
		menu.getBoundingClientRect().right,
	);
});

it("puts the menu above the content on narrow windows", async () => {
	await page.viewport(600, 700);
	renderPage();
	const menu = screen.getByTestId("side-menu");
	const content = screen.getByText("Page content");
	expect(content.getBoundingClientRect().top).toBeGreaterThanOrEqual(
		menu.getBoundingClientRect().bottom,
	);
	expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(600);
});

it("hides the menu column while keeping the content in place", async () => {
	await page.viewport(1000, 700);
	const { rerender } = render(
		<WithSideMenu menu={<nav aria-label="Topics">Menu items</nav>}>
			<input aria-label="Notes" defaultValue="kept" />
		</WithSideMenu>,
	);
	const input = screen.getByRole("textbox", { name: "Notes" });
	rerender(
		<WithSideMenu
			isMenuVisible={false}
			menu={<nav aria-label="Topics">Menu items</nav>}
		>
			<input aria-label="Notes" defaultValue="kept" />
		</WithSideMenu>,
	);
	expect(screen.queryByRole("navigation", { name: "Topics" })).toBeNull();
	expect(screen.getByRole("textbox", { name: "Notes" })).toBe(input);
	expect(input.getBoundingClientRect().left).toBeLessThan(256);
});
