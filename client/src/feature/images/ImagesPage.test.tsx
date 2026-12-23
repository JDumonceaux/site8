import ReduxProvider from "@providers/ReduxProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ImagesPage from "./ImagesPage";
import useImagesPageController from "./useImagesPageController";

vi.mock("./useImagesPageController", () => ({ default: vi.fn() }));

type Controller = ReturnType<typeof useImagesPageController>;

const noop = (): void => {};

const baseController: Controller = {
	availableFolders: ["Art"],
	count: 1,
	dragOverFolder: null,
	editingImage: null,
	error: null,
	folderFilter: "",
	foldersError: null,
	handleCardDragStart: noop,
	handleCardSelect: noop,
	handleCloseDialog: noop,
	handleDeleteImage: noop,
	handleFolderDragLeave: noop,
	handleFolderDragOver: noop,
	handleFolderDrop: noop,
	handleOpenEdit: noop,
	handleSaveImage: noop,
	imageItems: [
		{
			currentFolder: "2026/art",
			isMatched: true,
			seq: 0,
			src: "/images/2026/art/aaa.jpg",
			title: "Sunset",
		},
	],
	isDeletePending: false,
	isDialogOpen: false,
	isError: false,
	isFiltersOpen: false,
	isFoldersError: false,
	isFoldersLoading: false,
	isLoading: false,
	isMovePending: false,
	isUpdatePending: false,
	matchedFilter: "all",
	saveError: "",
	selectedCount: 0,
	selectedImageIds: new Set<number>(),
	setFolderFilter: noop,
	setIsFiltersOpen: noop,
	setMatchedFilter: noop,
};

describe("ImagesPage", () => {
	test.each([
		["moving", { isMovePending: true }],
		["deleting", { isDeletePending: true }],
		["saving", { isUpdatePending: true }],
	])("keeps the image grid on screen while %s", (_label, pending) => {
		expect.assertions(1);

		vi.mocked(useImagesPageController).mockReturnValue({
			...baseController,
			...pending,
		});
		render(
			<QueryClientProvider client={new QueryClient()}>
				<ReduxProvider>
					<MemoryRouter>
						<ImagesPage />
					</MemoryRouter>
				</ReduxProvider>
			</QueryClientProvider>,
		);

		expect(
			screen.getByRole("button", { name: "Edit Sunset" }),
		).toBeInTheDocument();
	});
});
