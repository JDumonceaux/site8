import type { Test } from "@site8/shared";
import { act, renderHook } from "@testing-library/react";

import { useTestItemDialogActions } from "./useTestItemDialogActions";

const test1: Test = { id: 5, name: "Sorting" };

const renderActions = () => {
	const onClose = vi.fn<() => void>();
	const onDelete = vi.fn<(itemId: number) => void>();
	const onSave = vi.fn<(updatedItem: Test, groupId: number) => void>();
	const { result } = renderHook(() =>
		useTestItemDialogActions({
			clearErrors: vi.fn<() => void>(),
			codeItems: [],
			comments: "",
			item: test1,
			name: "Sorting",
			onClose,
			onDelete,
			onSave,
			selectedGroupId: 2,
			tags: "",
			validate: () => true,
		}),
	);
	return { onClose, onDelete, onSave, result };
};

describe("useTestItemDialogActions", () => {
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
			expect.objectContaining({ id: 5, name: "Sorting" }),
			2,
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

		expect(onDelete).toHaveBeenCalledWith(5);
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
