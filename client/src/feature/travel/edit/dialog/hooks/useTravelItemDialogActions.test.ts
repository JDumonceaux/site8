import type { Place } from "@site8/shared";
import { act, renderHook } from "@testing-library/react";

import { createPlaceFormValues } from "../utils/placeFormTransforms";
import { useTravelItemDialogActions } from "./useTravelItemDialogActions";

const place: Place = { id: 7, name: "Colosseum" };

const renderActions = () => {
	const onClose = vi.fn<() => void>();
	const onDelete = vi.fn<(itemId: number) => void>();
	const onSave = vi.fn<(updatedItem: Place) => void>();
	const { result } = renderHook(() =>
		useTravelItemDialogActions({
			clearErrors: vi.fn<() => void>(),
			formValues: createPlaceFormValues(place),
			item: place,
			onClose,
			onDelete,
			onSave,
			validate: () => true,
		}),
	);
	return { onClose, onDelete, onSave, result };
};

describe("useTravelItemDialogActions", () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	// The page closes the dialog when the save succeeds, so a failed save
	// keeps what the user typed.
	test("saves without closing the dialog", () => {
		expect.assertions(2);

		const { onClose, onSave, result } = renderActions();
		act(() => {
			result.current.handleSave();
		});

		expect(onSave).toHaveBeenCalledWith(
			expect.objectContaining({ id: 7, name: "Colosseum" }),
		);
		expect(onClose).not.toHaveBeenCalled();
	});

	test("deletes without closing the dialog", () => {
		expect.assertions(2);

		vi.spyOn(globalThis, "confirm").mockReturnValue(true);
		const { onClose, onDelete, result } = renderActions();
		act(() => {
			result.current.handleDelete();
		});

		expect(onDelete).toHaveBeenCalledWith(7);
		expect(onClose).not.toHaveBeenCalled();
	});

	test("closes the dialog on cancel", () => {
		expect.assertions(1);

		const { onClose, result } = renderActions();
		act(() => {
			result.current.handleCancel();
		});

		expect(onClose).toHaveBeenCalledOnce();
	});
});
