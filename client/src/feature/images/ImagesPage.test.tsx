import ReduxProvider from "@providers/ReduxProvider";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
	foldersTitle: "Image Folders 2026",
	handleCardDragStart: noop,
	handleCardSelect: noop,
	handleCloseDialog: noop,
	handleDeleteImage: noop,
	handleFolderDragLeave: noop,
	handleFolderDragOver: noop,
	handleFolderDrop: noop,
	handleMoveSelected: noop,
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
	selectedSrcs: new Set<string>(),
	setFolderFilter: noop,
	setIsFiltersOpen: noop,
	setMatchedFilter: noop,
};

const renderPage = (controller: Partial<Controller> = {}): void => {
	vi.mocked(useImagesPageController).mockReturnValue({
		...baseController,
		...controller,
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
};

describe("ImagesPage", () => {
	test("names the folder panel with the year the server lists", () => {
		renderPage();

		expect(
			screen.getByRole("heading", { name: "Image Folders 2026" }),
		).toBeInTheDocument();
	});

	test("moves the selected images to a folder without dragging", async () => {
		const handleMoveSelected = vi.fn<(folder: string) => void>();
		renderPage({
			availableFolders: ["Art", "Travel"],
			handleMoveSelected,
			selectedCount: 2,
		});

		await userEvent.click(
			screen.getByRole("button", { name: "Move 2 selected images to Travel" }),
		);

		expect(handleMoveSelected).toHaveBeenCalledExactlyOnceWith("Travel");
	});

	test("offers no move buttons until an image is selected", () => {
		renderPage({ availableFolders: ["Art"], selectedCount: 0 });

		expect(screen.queryByRole("button", { name: /^Move /u })).toBeNull();
		expect(screen.getByText("Art")).toBeInTheDocument();
	});

	test("says so when the year has no folders", () => {
		renderPage({ availableFolders: [] });

		expect(screen.getByText("No folders for this year yet.")).toBeVisible();
	});

	test.each([
		["No images yet.", {}],
		["No images match the filters.", { folderFilter: "Art" }],
	])("says %s when there is nothing to list", (message, filters) => {
		renderPage({ ...filters, count: 0, imageItems: [] });

		expect(screen.getByText(message)).toBeVisible();
	});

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
