import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AppWrapper } from "../../test/AppWrapper";
import { IMAGE_DRAG_TYPE } from "./imageDrag";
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

const renderController = async (
	change?: Promise<Response>,
	getItems = async () => images,
) => {
	vi.spyOn(globalThis, "fetch").mockImplementation(async (_input, init) => {
		if (change && init?.method !== "GET") {
			const response = await change;
			return response.clone();
		}
		return Response.json({
			items: await getItems(),
			metadata: { title: "Images" },
		});
	});
	const { result } = renderHook(() => useImagesPageController(), {
		wrapper: AppWrapper,
	});
	await waitFor(() => {
		expect(result.current.imageItems).toHaveLength(2);
	});
	return result;
};

type Controller = ReturnType<typeof useImagesPageController>;

const dropOnFolder = (
	result: { readonly current: Controller },
	dataTransfer: DataTransfer,
): void => {
	const event = {
		dataTransfer,
		preventDefault: vi.fn(),
	} as unknown as Parameters<Controller["handleFolderDrop"]>[0];
	act(() => {
		result.current.handleFolderDragOver(event, "Travel");
	});
	act(() => {
		result.current.handleFolderDrop(event, "Travel");
	});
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
				result.current.handleCardSelect(images[0].src);
			});

			expect(result.current.selectedCount).toBe(1);

			act(() => {
				if (filter === "folder") result.current.setFolderFilter("Art");
				else result.current.setMatchedFilter("matchedOnly");
			});

			expect(result.current.selectedCount).toBe(0);
		},
	);

	test("moves the selection when an image card is dropped on a folder", async () => {
		const result = await renderController();
		act(() => {
			result.current.handleCardSelect(images[0].src);
		});
		const dataTransfer = new DataTransfer();
		dataTransfer.setData(IMAGE_DRAG_TYPE, images[0].src);
		dropOnFolder(result, dataTransfer);

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				expect.stringContaining("/images/move"),
				expect.anything(),
			);
		});
	});

	test("ignores a desktop file dropped on a folder", async () => {
		const result = await renderController();
		act(() => {
			result.current.handleCardSelect(images[0].src);
		});
		const dataTransfer = new DataTransfer();
		dataTransfer.items.add(new File(["x"], "report.pdf"));
		dropOnFolder(result, dataTransfer);

		expect(result.current.dragOverFolder).toBeNull();
		expect(result.current.isMovePending).toBe(false);
		expect(fetch).not.toHaveBeenCalledWith(
			expect.stringContaining("/images/move"),
			expect.anything(),
		);
	});

	// The position of an image changes when files are added or removed.
	test("keeps the same image selected when the list changes", async () => {
		const reload = Promise.withResolvers<typeof images>();
		let items = Promise.resolve(images);
		const result = await renderController(
			Promise.resolve(Response.json({ id: 1, ok: true, src: "" })),
			async () => items,
		);
		items = reload.promise;
		act(() => {
			result.current.handleSaveImage({
				src: images[0].src,
				targetFileName: "a.jpg",
				title: "New title",
			});
		});
		await waitFor(() => {
			// Images and folders twice, and the save.
			expect(fetch).toHaveBeenCalledTimes(5);
		});
		act(() => {
			result.current.handleCardSelect(images[1].src);
		});
		reload.resolve([{ ...images[1], seq: 0 }]);
		await waitFor(() => {
			expect(result.current.imageItems).toHaveLength(1);
		});
		act(() => {
			result.current.handleMoveSelected("Travel");
		});

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				expect.stringContaining("/images/move"),
				expect.objectContaining({
					body: JSON.stringify({
						imageSrcs: [images[1].src],
						targetFolder: "Travel",
					}),
				}),
			);
		});
	});

	test("keeps the dialog open with the reason when deleting fails", async () => {
		const result = await renderController(
			Promise.resolve(
				Response.json({ error: "Image file not found" }, { status: 404 }),
			),
		);
		const [first] = result.current.imageItems;
		act(() => {
			result.current.handleOpenEdit(first);
		});
		act(() => {
			result.current.handleDeleteImage(first);
		});

		await waitFor(() => {
			expect(result.current.saveError).toBe("Image file not found");
		});
		expect(result.current.isDialogOpen).toBe(true);
	});

	test("closes the dialog once the image is deleted", async () => {
		const deletion = Promise.withResolvers<Response>();
		const result = await renderController(deletion.promise);
		const [first] = result.current.imageItems;
		act(() => {
			result.current.handleOpenEdit(first);
		});
		act(() => {
			result.current.handleDeleteImage(first);
		});

		expect(result.current.isDialogOpen).toBe(true);

		deletion.resolve(
			Response.json({ deletedFile: true, ok: true, removedEntries: 1 }),
		);
		await waitFor(() => {
			expect(result.current.isDialogOpen).toBe(false);
		});
	});

	test("keeps a second image open when the save of the first finishes", async () => {
		const save = Promise.withResolvers<Response>();
		const result = await renderController(save.promise);
		const [first, second] = result.current.imageItems;

		act(() => {
			result.current.handleOpenEdit(first);
		});
		act(() => {
			result.current.handleSaveImage({
				src: first.src,
				targetFileName: "a.jpg",
				title: "New title",
			});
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
