import { createRequire } from "node:module";
import { expect, type Page, test } from "@playwright/test";

const require = createRequire(import.meta.url);
const AXE_PATH = require.resolve("axe-core/axe.min.js");

/**
 * Runs axe-core on the page for WCAG 2.2 A and AA rules.
 */
const findViolations = async (page: Page): Promise<string[]> => {
	type AxeResults = {
		readonly violations: readonly {
			readonly id: string;
			readonly nodes: readonly unknown[];
		}[];
	};

	await page.addScriptTag({ path: AXE_PATH });
	const results = await page.evaluate<AxeResults>(async () => {
		const { axe } = globalThis as unknown as {
			axe: { run: (options: object) => Promise<AxeResults> };
		};
		return axe.run({
			runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
		});
	});
	return results.violations.map(
		(violation) => `${violation.id} (${String(violation.nodes.length)})`,
	);
};

for (const [path, ready] of [
	["/", "Topics"],
	["/travel", "Add new place"],
	["/tests", "Add test to group"],
	["/images", "Filters"],
] as const) {
	test(`${path} has no WCAG A or AA violations`, async ({ page }) => {
		await page.goto(path);
		await expect(page.getByRole("main")).toBeVisible();
		await expect(page.getByLabel(ready).first()).toBeVisible();

		expect(await findViolations(page)).toStrictEqual([]);
	});
}

test("the home page reflows at 320 px without scrolling sideways", async ({
	page,
}) => {
	await page.setViewportSize({ height: 640, width: 320 });
	await page.goto("/");
	await expect(page.getByRole("navigation", { name: "Topics" })).toBeVisible();

	const scrollWidth = await page
		.locator("html")
		.evaluate((html) => html.scrollWidth);
	expect(scrollWidth).toBeLessThanOrEqual(320);
});
