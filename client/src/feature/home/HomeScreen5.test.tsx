import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import HomeScreen5 from "./HomeScreen5";

afterEach(cleanup);

describe("HomeScreen5", () => {
	// WCAG 1.4.10: content reflows at 320 CSS px without scrolling sideways.
	it("fits a 320 px wide window", async () => {
		await page.viewport(320, 640);
		render(
			<MemoryRouter>
				<div style={{ margin: "0 16px" }}>
					<HomeScreen5 />
				</div>
			</MemoryRouter>,
		);
		await screen.findByRole("navigation", { name: "Topics" });

		const tooWide = [...document.body.querySelectorAll<HTMLElement>("*")]
			.filter((element) => element.getBoundingClientRect().right > 320)
			.map(
				(element) =>
					`${element.tagName}.${element.className} ${String(Math.round(element.getBoundingClientRect().right))}`,
			);

		expect(tooWide).toStrictEqual([]);
		expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
	});

	it("keeps the circle layout in a wide window", async () => {
		await page.viewport(1280, 800);
		render(
			<MemoryRouter>
				<HomeScreen5 />
			</MemoryRouter>,
		);

		const [circleLink] = screen.getAllByRole("link", { name: "React" });

		expect(getComputedStyle(circleLink).position).toBe("absolute");
	});
});
