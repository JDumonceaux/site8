import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AppWrapper } from "../../test/AppWrapper";
import useImagesPageController from "./useImagesPageController";

const images = [
	{
		fileName: "a.jpg",
		folder: "2026/art",
		isTitleGenerated: true,
		seq: 0,
		src: "/images/2026/art/a.jpg",
		title: "A",
	},
	{
		fileName: "b.jpg",
		folder: "2026/art",
		seq: 1,
		src: "/images/2026/art/b.jpg",
		title: "Saved title",
	},
];

const renderController = async (save?: Promise<Response>) => {
	vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) =>
		save && init?.method === "PUT"
			? save
			: Response.json({ items: images, metadata: { title: "Images" } }),
	);
	const { result } = renderHook(() => useImagesPageController(), {
		wrapper: AppWrapper,
	});
	await waitFor(() => {
		expect(result.current.imageItems).toHaveLength(2);
	});
	return result;
};

describe("useImagesPageController", () => {
	afterEach(() => {
		cleanup();
		vi.restoreAllMocks();
	});

	test("marks only titles made from the file name as generated", async () => {
		const result = await renderController();

		expect(
			result.current.imageItems.map((image) => image.isTitleGenerated ?? false),
		).toStrictEqual([true, false]);
	});

	test.each(["folder", "matched"])(
		"drops the selection when the %s filter changes, so nothing hidden is counted",
		async (filter) => {
			const result = await renderController();
			act(() => {
				result.current.handleCardSelect(0);
			});

			expect(result.current.selectedCount).toBe(1);

			act(() => {
				if (filter === "folder") result.current.setFolderFilter("Art");
				else result.current.setMatchedFilter("matchedOnly");
			});

			expect(result.current.selectedCount).toBe(0);
		},
	);

	test("keeps a second image open when the save of the first finishes", async () => {
		const save = Promise.withResolvers<Response>();
		const result = await renderController(save.promise);
		const [first, second] = result.current.imageItems;

		act(() => {
			result.current.handleOpenEdit(first);
		});
		act(() => {
			result.current.handleSaveImage(first, "", "a.jpg", "", "New title");
		});
		await waitFor(() => {
			expect(result.current.isUpdatePending).toBe(true);
		});
		act(() => {
			result.current.handleCloseDialog();
		});
		act(() => {
			result.current.handleOpenEdit(second);
		});
		save.resolve(Response.json({ id: 1, ok: true, src: first.src }));
		await waitFor(() => {
			expect(result.current.isUpdatePending).toBe(false);
		});

		expect(result.current.editingImage?.src).toBe(second.src);
		expect(result.current.isDialogOpen).toBe(true);
	});
});
