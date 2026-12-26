import type { Place } from "@site8/shared";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import TravelItemEditDialog from "./TravelItemEditDialog";

afterEach(cleanup);

const place: Place = { id: 7, lat: 48.2, lon: 16.4, name: "Café Gerstner" };

describe("TravelItemEditDialog", () => {
	it.each([
		["Latitude", "123", "Latitude must be between -90 and 90."],
		["Longitude", "-181", "Longitude must be between -180 and 180."],
	])(
		"shows an out-of-range %s on the field and does not save",
		async (label, value, message) => {
			const onSave = vi.fn<(item: Place) => void>();
			render(
				<TravelItemEditDialog
					isOpen={true}
					item={place}
					onClose={vi.fn()}
					onSave={onSave}
				/>,
			);
			const field = screen.getByRole("textbox", { name: label });

			await userEvent.clear(field);
			await userEvent.type(field, value);
			await userEvent.click(screen.getByRole("button", { name: "Save" }));

			expect(await screen.findByText(message)).toBeVisible();
			expect(field).toHaveAttribute("aria-invalid", "true");
			expect(onSave).not.toHaveBeenCalled();
		},
	);

	it("can save again once an out-of-range latitude is corrected", async () => {
		const onSave = vi.fn<(item: Place) => void>();
		render(
			<TravelItemEditDialog
				isOpen={true}
				item={place}
				onClose={vi.fn()}
				onSave={onSave}
			/>,
		);
		const field = screen.getByRole("textbox", { name: "Latitude" });
		const save = screen.getByRole("button", { name: "Save" });

		await userEvent.fill(field, "123");
		await userEvent.click(save);

		expect(
			await screen.findByText("Latitude must be between -90 and 90."),
		).toBeVisible();

		await userEvent.fill(field, "45");
		await userEvent.click(save);

		expect(onSave).toHaveBeenCalledExactlyOnceWith(
			expect.objectContaining({ lat: 45 }),
		);
	});

	it("shows a failed save inside the dialog, next to its buttons", () => {
		render(
			<TravelItemEditDialog
				isOpen={true}
				item={place}
				onClose={vi.fn()}
				onSave={vi.fn()}
				saveError="Failed to save place: Name is required."
			/>,
		);

		expect(screen.getByRole("alert")).toHaveTextContent(
			"Failed to save place: Name is required.",
		);
	});

	it.each([
		["a new place", null],
		["an existing place", place],
	])(
		"closes %s with one Escape from the description box",
		async (_label, item) => {
			const onClose = vi.fn<() => void>();
			render(
				<TravelItemEditDialog
					isOpen={true}
					item={item}
					onClose={onClose}
					onSave={vi.fn()}
				/>,
			);

			// Focused directly, as a keyboard user tabbing in would.
			screen.getByRole("textbox", { name: "Description" }).focus();
			await userEvent.keyboard("{Escape}");

			await waitFor(() => {
				expect(onClose).toHaveBeenCalledOnce();
			});
		},
	);
});
