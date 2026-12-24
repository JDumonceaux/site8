import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { ImageFile } from "@site8/shared";
import { imagePath, readItems } from "./support/data";

// startApi.mjs puts two images in <year>/landscapes and an empty
// <year>/archive folder.
const YEAR = String(new Date().getFullYear());

const findImage = (fileName: string): ImageFile | undefined =>
	readItems<ImageFile>("images.json").find(
		(item) => item.fileName === fileName,
	);

test("edits an image's title and description", async ({ page }) => {
	await page.goto("/images");
	await page.getByRole("button", { name: "Edit E2E sunrise" }).click();
	const dialog = page.getByRole("dialog");
	await dialog.locator("#image-edit-title").fill("E2E dawn");
	await dialog.locator("#image-edit-description").fill("First light");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect(dialog).toBeHidden();
	await expect
		.poll(() => findImage("e2e_sunrise.png"))
		.toMatchObject({ description: "First light", title: "E2E dawn" });
});

test("moves a selected image to another folder without dragging", async ({
	page,
}) => {
	await page.goto("/images");
	await expect(
		page.getByRole("heading", { name: `Image Folders ${YEAR}` }),
	).toBeVisible();

	await page.getByRole("button", { name: "Select E2E sunset" }).click();
	await page
		.getByRole("button", { name: "Move 1 selected image to Archive" })
		.click();

	await expect
		.poll(() => existsSync(imagePath(YEAR, "archive", "e2e_sunset.png")))
		.toBe(true);
	expect(existsSync(imagePath(YEAR, "landscapes", "e2e_sunset.png"))).toBe(
		false,
	);
	await expect
		.poll(() => findImage("e2e_sunset.png")?.folder)
		.toBe(`${YEAR}/archive`);
});
