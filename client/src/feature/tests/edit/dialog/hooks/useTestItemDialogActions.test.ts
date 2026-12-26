import type { Test, TestCode } from "@site8/shared";
import { act, renderHook } from "@testing-library/react";

import { useTestItemDialogActions } from "./useTestItemDialogActions";

const test1: Test = { id: 5, name: "Sorting" };

type RenderOptions = {
	readonly comments?: string;
	readonly item?: Test;
	readonly name?: string;
};

const renderActions = ({
	comments = "",
	item = test1,
	name = "Sorting",
}: RenderOptions = {}) => {
	const onClose = vi.fn<() => void>();
	const onDelete = vi.fn<(itemId: number) => void>();
	const onSave = vi.fn<(updatedItem: Test, groupId: number) => void>();
	const { result } = renderHook(() =>
		useTestItemDialogActions({
			clearErrors: vi.fn<() => void>(),
			codeItems: item.code ?? [],
			comments,
			item,
			name,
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

	// Some stored code blocks have no id, and the server rejects a new test
	// whose code blocks lack one.
	test("copies code blocks without an id under unused ids", () => {
		expect.assertions(1);

		const code = [
			{ content: "a", type: "bash" },
			{ content: "b", id: 1, type: "bash" },
			{ content: "c", type: "bash" },
		] as TestCode[];
		const { onSave, result } = renderActions({ item: { ...test1, code } });
		act(() => {
			result.current.handleCopy();
		});

		expect(onSave).toHaveBeenCalledWith(
			{
				code: [
					{ content: "a", id: 2, type: "bash" },
					{ content: "b", id: 1, type: "bash" },
					{ content: "c", id: 3, type: "bash" },
				],
				id: 0,
				name: "Sorting",
				tags: [],
			},
			2,
		);
	});

	test("copies what is in the form, including unsaved edits", () => {
		expect.assertions(1);

		const { onSave, result } = renderActions({
			comments: "New comment",
			name: "Renamed",
		});
		act(() => {
			result.current.handleCopy();
		});

		expect(onSave).toHaveBeenCalledWith(
			expect.objectContaining({
				comments: "New comment",
				id: 0,
				name: "Renamed",
			}),
			2,
		);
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
