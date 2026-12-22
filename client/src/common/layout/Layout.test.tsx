import {
	cleanup,
	render,
	screen,
	waitFor,
	within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { QueryWrapper } from "../../test/QueryWrapper";
import Layout from "./Layout";

afterEach(() => {
	cleanup();
	vi.restoreAllMocks();
});

const queryRail = (): HTMLElement | null =>
	screen.queryByRole("navigation", { name: "Main pages" });

// Resizing the window during a page transition aborts it with an unhandled error.
const waitForPageTransition = async (): Promise<void> =>
	waitFor(() => expect(document.activeViewTransition).toBeNull());

it("switches between modal and in-layout navigation at the expanded breakpoint", async () => {
	const width = window.innerWidth;
	const height = window.innerHeight;
	try {
		await page.viewport(800, 700);
		const user = userEvent.setup();
		render(
			<MemoryRouter>
				<Layout>
					<div>Page content</div>
				</Layout>
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);
		const trigger = screen.getByRole("button", {
			name: "Toggle navigation menu",
		});
		await user.click(trigger);
		expect(
			screen.getByRole("dialog", { name: "Site navigation" }),
		).toBeInTheDocument();

		await page.viewport(1300, 700);
		await waitFor(() =>
			expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
		);
		const navigation = await screen.findByRole("navigation", {
			name: "Site navigation",
		});
		const content = document.querySelector("#main-content");
		if (!content) throw new Error("Missing main content");
		expect(navigation.getBoundingClientRect().width).toBe(360);
		expect(content.getBoundingClientRect().left).toBeGreaterThanOrEqual(
			navigation.getBoundingClientRect().right,
		);
		await user.click(trigger);
		await waitFor(() =>
			expect(
				screen.queryByRole("navigation", { name: "Site navigation" }),
			).not.toBeInTheDocument(),
		);
		const rail = screen.getByRole("navigation", { name: "Main pages" });
		expect(content.getBoundingClientRect().left).toBe(
			rail.getBoundingClientRect().right,
		);
	} finally {
		cleanup();
		await page.viewport(width, height);
	}
});

it("keeps the main pages in a rail on wide windows and marks the current one", async () => {
	const width = window.innerWidth;
	const height = window.innerHeight;
	try {
		await page.viewport(839, 700);
		render(
			<MemoryRouter initialEntries={["/images"]}>
				<Layout>
					<div style={{ height: 3000 }}>Page content</div>
				</Layout>
			</MemoryRouter>,
			{ wrapper: QueryWrapper },
		);
		expect(queryRail()).toBeNull();

		await page.viewport(840, 700);
		await waitFor(() => expect(queryRail()).toBeVisible());
		const rail = screen.getByRole("navigation", { name: "Main pages" });
		expect(
			within(rail).getByRole("link", { current: "page" }),
		).toHaveTextContent("Images");

		const { top } = rail.getBoundingClientRect();
		window.scrollTo(0, 1000);
		expect(rail.getBoundingClientRect().top).toBe(top);

		await userEvent.click(within(rail).getByRole("link", { name: "Travel" }));
		await waitFor(() =>
			expect(
				within(rail).getByRole("link", { current: "page" }),
			).toHaveTextContent("Travel"),
		);
		await waitForPageTransition();

		// The open drawer lists the same pages, so it takes the rail's place.
		await page.viewport(1300, 700);
		await userEvent.click(
			screen.getByRole("button", { name: "Toggle navigation menu" }),
		);
		await waitFor(() => expect(queryRail()).toBeNull());
	} finally {
		cleanup();
		await page.viewport(width, height);
	}
});
