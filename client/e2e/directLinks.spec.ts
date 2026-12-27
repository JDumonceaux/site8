import { expect, test } from "@playwright/test";

// The dev server sends /api requests to the API, but the "API" menu's pages
// live under /api too.
test("a page under the API menu opens from its address", async ({ page }) => {
	await page.goto("/api/api-composition-pattern");

	await expect(
		page.getByRole("heading", { name: "API Composition Pattern" }).first(),
	).toBeVisible();
});
