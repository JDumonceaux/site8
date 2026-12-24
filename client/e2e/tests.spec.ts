import { expect, test } from "@playwright/test";
import type { Test } from "@site8/shared";
import { readItems } from "./support/data";

const NAME = "E2E Test";

/**
 * The saved record of the test these specs create, if there is one.
 */
const findTest = (): Test | undefined =>
	readItems<Test>("tests.json").find((item) => item.name === NAME);

test("adds, edits and deletes a test", async ({ page }) => {
	await page.goto("/tests");
	await page.getByRole("button", { name: "Add test to group" }).first().click();
	const dialog = page.getByRole("dialog");
	await dialog.locator("#name").fill(NAME);
	await dialog.locator("#comments").fill("first note");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect(dialog).toBeHidden();
	await expect.poll(() => findTest()).toMatchObject({ comments: "first note" });

	await page.reload();
	await page.getByRole("button", { name: `Edit ${NAME}` }).click();
	await dialog.locator("#comments").fill("second note");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect
		.poll(() => findTest())
		.toMatchObject({ comments: "second note" });

	await page.reload();
	await page.getByRole("button", { name: `Edit ${NAME}` }).click();
	page.once("dialog", (confirm) => {
		void confirm.accept();
	});
	await dialog.getByRole("button", { name: "Delete" }).click();

	await expect.poll(() => findTest()).toBeUndefined();
});

test("saving a test unchanged leaves its record identical", async ({
	page,
}) => {
	const item = readItems<Test>("tests.json").find(
		(candidate) => (candidate.code?.length ?? 0) > 0 && candidate.comments,
	);
	if (!item) throw new Error("The data has no test with code and comments.");
	const before = JSON.stringify(item);

	await page.goto("/tests");
	await page
		.getByRole("button", { name: `Edit ${item.name}` })
		.first()
		.click();
	const dialog = page.getByRole("dialog");
	await dialog.getByRole("button", { name: "Save" }).click();
	await expect(dialog).toBeHidden();

	await expect
		.poll(() =>
			JSON.stringify(
				readItems<Test>("tests.json").find(
					(candidate) => candidate.id === item.id,
				),
			),
		)
		.toBe(before);
});
