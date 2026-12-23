import type { Place } from "@site8/shared";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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
});
