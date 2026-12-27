import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { CSSProperties } from "react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent as browserUser, page } from "vitest/browser";
import { emulateMedia } from "../../test/displayModes";
import AppBar from "./AppBar";

afterEach(cleanup);

const renderAppBar = (props: Partial<Parameters<typeof AppBar>[0]> = {}) =>
	render(
		<MemoryRouter>
			<AppBar {...props} />
		</MemoryRouter>,
	);

describe("AppBar", () => {
	it("renders an accessible navigation app bar and skip link", () => {
		renderAppBar();

		expect(screen.getByRole("banner")).toBeInTheDocument();
		expect(
			screen.getByRole("link", { name: "Skip to main content" }),
		).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Toggle navigation menu" }),
		).toBeInTheDocument();
	});

	it("shows the focused skip link without moving the bar contents", () => {
		renderAppBar();
		const menuButton = screen.getByRole("button", {
			name: "Toggle navigation menu",
		});
		const { top } = menuButton.getBoundingClientRect();
		const skipLink = screen.getByRole("link", { name: "Skip to main content" });
		skipLink.focus();

		expect(skipLink.getBoundingClientRect().height).toBe(48);
		expect(menuButton.getBoundingClientRect().top).toBe(top);
	});

	it("opens the modal navigation drawer and closes it on navigation", async () => {
		const width = window.innerWidth;
		const height = window.innerHeight;
		await page.viewport(800, 700);
		try {
			const user = userEvent.setup();
			renderAppBar();

			await user.click(
				screen.getByRole("button", { name: "Toggle navigation menu" }),
			);

			expect(
				screen.getByRole("dialog", { name: "Site navigation" }),
			).toBeInTheDocument();
			expect(screen.getByRole("group", { name: "Site" })).toBeVisible();
			expect(screen.getByRole("group", { name: "Topics" })).toBeVisible();
			const home = screen.getByRole("link", { name: /^Home$/u });
			expect(home).toHaveAttribute("aria-current", "page");
			await user.click(home);
			await waitFor(() =>
				expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
			);
		} finally {
			await page.viewport(width, height);
		}
	});

	it("leaves an open modal drawer out of print", async () => {
		const { innerHeight, innerWidth } = globalThis;
		await page.viewport(800, 700);
		try {
			renderAppBar();
			await userEvent.click(
				screen.getByRole("button", { name: "Toggle navigation menu" }),
			);
			expect(screen.getByRole("dialog")).toBeInTheDocument();

			await emulateMedia({}, "print");
			await waitFor(() => {
				expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
			});
			expect(
				screen.getByRole("navigation", { hidden: true }),
			).not.toBeVisible();
		} finally {
			await emulateMedia({});
			await page.viewport(innerWidth, innerHeight);
		}
	});

	it("tints its surface only while content is scrolled beneath it", async () => {
		render(
			<MemoryRouter>
				<div
					style={
						{
							"--md-sys-color-surface": "rgb(1, 1, 1)",
							"--md-sys-color-surface-container": "rgb(2, 2, 2)",
							height: 5000,
						} as CSSProperties
					}
				>
					<AppBar />
				</div>
			</MemoryRouter>,
		);
		const surface = screen.getByRole("banner");
		const expectBackground = async (color: string): Promise<void> => {
			await waitFor(() =>
				expect(getComputedStyle(surface).backgroundColor).toBe(color),
			);
		};

		await expectBackground("rgb(1, 1, 1)");
		window.scrollTo(0, 300);
		await expectBackground("rgb(2, 2, 2)");
		window.scrollTo(0, 0);
		await expectBackground("rgb(1, 1, 1)");
	});

	it("tints the hovered menu button once", async () => {
		renderAppBar();
		const button = screen.getByRole("button", {
			name: "Toggle navigation menu",
		});
		button.style.setProperty("--md-sys-color-on-surface", "rgb(0, 0, 0)");
		await browserUser.hover(button);
		await waitFor(() => {
			expect(getComputedStyle(button, "::after").opacity).toBe("0.08");
		});
		await Promise.all(
			button.getAnimations().map(async ({ finished }) => finished),
		);
		expect(getComputedStyle(button).backgroundColor).toBe("rgba(0, 0, 0, 0)");
	});

	it("supports center-aligned and leading/trailing content", () => {
		renderAppBar({
			actions: <button type="button">Action</button>,
			leading: <button type="button">Leading</button>,
			title: "Person",
			variant: "center-aligned",
		});

		expect(screen.getByRole("link", { name: "Person home" })).toHaveTextContent(
			"Person",
		);
		expect(screen.getByRole("button", { name: "Leading" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
	});
});
