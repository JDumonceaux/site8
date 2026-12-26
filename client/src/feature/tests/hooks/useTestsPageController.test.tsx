import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AppWrapper } from "../../../test/AppWrapper";
import useTestsPageController from "./useTestsPageController";

describe("useTestsPageController", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	test("keeps a second test open when the save of the first finishes", async () => {
		const save = Promise.withResolvers<Response>();
		vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) =>
			init?.method === "PUT" ? save.promise : Response.json({ items: [] }),
		);
		const { result } = renderHook(() => useTestsPageController(), {
			wrapper: AppWrapper,
		});
		const first = { id: 1, name: "First" };
		const second = { id: 2, name: "Second" };

		act(() => {
			result.current.editItem(first, 1);
		});
		act(() => {
			result.current.saveItem(first, 1);
		});
		await waitFor(() => {
			expect(result.current.isSaving).toBe(true);
		});
		act(() => {
			result.current.closeDialog();
		});
		act(() => {
			result.current.editItem(second, 1);
		});
		save.resolve(Response.json({}));
		await waitFor(() => {
			expect(result.current.isSaving).toBe(false);
		});

		expect(result.current.editingItem).toBe(second);
		expect(result.current.isDialogOpen).toBe(true);
	});

	test("keeps the dialog open and explains a failed save in it", async () => {
		vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) =>
			init?.method === "PUT"
				? Response.json({ error: "Item 1 not found" }, { status: 404 })
				: Response.json({ items: [] }),
		);
		const { result } = renderHook(() => useTestsPageController(), {
			wrapper: AppWrapper,
		});
		const item = { id: 1, name: "First" };

		act(() => {
			result.current.editItem(item, 1);
		});
		act(() => {
			result.current.saveItem(item, 1);
		});
		await waitFor(() => {
			expect(result.current.saveError).toBe(
				"Failed to update item: Item 1 not found",
			);
		});

		expect(result.current.isDialogOpen).toBe(true);

		act(() => {
			result.current.closeDialog();
		});

		expect(result.current.saveError).toBe("");
	});
});
