import { expect, test } from "@playwright/test";
import type { Place } from "@site8/shared";
import { readItems } from "./support/data";

const NAME = "E2E Place";

const findPlace = (name: string): Place | undefined =>
	readItems<Place>("places.json").find((place) => place.name === name);

test("adds, edits and deletes a place", async ({ page }) => {
	await page.goto("/travel");
	await page.getByRole("button", { name: "Add new place" }).click();
	const dialog = page.getByRole("dialog");
	await dialog.locator("#name").fill(NAME);
	await dialog.locator("#city").fill("Bergen");
	await dialog.locator("#country").fill("Norway");
	await dialog.locator("#lat").fill("60.39");
	await dialog.locator("#lon").fill("5.32");
	await dialog.locator("#tags").fill("one, two");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect(dialog).toBeHidden();
	await expect(page.getByText("Place added successfully")).toBeVisible();
	await expect
		.poll(() => findPlace(NAME))
		.toMatchObject({
			city: "Bergen",
			country: "Norway",
			lat: 60.39,
			lon: 5.32,
			tags: ["one", "two"],
		});

	await page.reload();
	await page.getByRole("button", { name: `Edit ${NAME}` }).click();
	await dialog.locator("#city").fill("Oslo");
	await dialog.locator("#lat").fill("59.91");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect(page.getByText("Place updated successfully")).toBeVisible();
	await expect
		.poll(() => findPlace(NAME))
		.toMatchObject({ city: "Oslo", lat: 59.91, lon: 5.32 });

	await page.getByRole("button", { name: `Edit ${NAME}` }).click();
	page.once("dialog", (confirm) => {
		void confirm.accept();
	});
	await dialog.getByRole("button", { name: "Delete" }).click();

	await expect.poll(() => findPlace(NAME)).toBeUndefined();
	await page.reload();
	await expect(page.getByRole("button", { name: `Edit ${NAME}` })).toHaveCount(
		0,
	);
});

test("rejects an out-of-range latitude on the field", async ({ page }) => {
	const [place] = readItems<Place>("places.json");
	await page.goto("/travel");
	await page
		.getByRole("button", { name: `Edit ${place.name}` })
		.first()
		.click();
	const dialog = page.getByRole("dialog");
	await dialog.locator("#lat").fill("123");
	await dialog.getByRole("button", { name: "Save" }).click();

	await expect(
		dialog.getByText("Latitude must be between -90 and 90."),
	).toBeVisible();
	await expect(dialog.locator("#lat")).toHaveAttribute("aria-invalid", "true");
	expect(findPlace(place.name)?.lat).toBe(place.lat);
});

test("saving a place unchanged leaves its record identical", async ({
	page,
}) => {
	const place = readItems<Place>("places.json").find(
		(item) => (item.urls?.length ?? 0) > 0 && (item.images?.length ?? 0) > 0,
	);
	if (!place) throw new Error("The data has no place with urls and images.");
	const before = JSON.stringify(place);

	await page.goto("/travel");
	await page
		.getByRole("button", { name: `Edit ${place.name}` })
		.first()
		.click();
	await page.getByRole("dialog").getByRole("button", { name: "Save" }).click();
	await expect(page.getByText("Place updated successfully")).toBeVisible();

	const after = readItems<Place>("places.json").find(
		(item) => item.id === place.id,
	);
	expect(JSON.stringify(after)).toBe(before);
});
