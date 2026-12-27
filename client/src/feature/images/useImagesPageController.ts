import useSnackbar from "@common/snackbar/useSnackbar";
import type { ImageFile, ImageUpdateInput, MatchedFilter } from "@site8/shared";
import type { ImageItem } from "@types";
import { type DragEvent, useCallback, useRef, useState } from "react";
import { describeMoveResult } from "./describeMoveResult";
import { isImageDrag } from "./imageDrag";
import useDeleteImage from "./useDeleteImage";
import useImageFolders from "./useImageFolders";
import useImages from "./useImages";
import useMoveImages from "./useMoveImages";
import useUpdateImage from "./useUpdateImage";

const toImageItem = (item: ImageFile, index: number): ImageItem => ({
	currentFolder: item.folder,
	...(item.description && { description: item.description }),
	isMatched: (item.id ?? 0) > 0,
	isTitleGenerated: item.isTitleGenerated ?? item.title === undefined,
	seq: item.seq ?? index,
	src: item.src ?? "",
	title: item.title ?? item.fileName,
});

const EMPTY_FOLDERS: readonly string[] = [];

type UseImagesPageControllerResult = {
	readonly availableFolders: readonly string[];
	readonly count: number;
	readonly dragOverFolder: null | string;
	readonly editingImage: ImageItem | null;
	readonly error: unknown;
	readonly folderFilter: string;
	readonly foldersError: unknown;
	readonly foldersTitle: string;
	readonly handleCardDragStart: (src: string) => void;
	readonly handleCardSelect: (src: string) => void;
	readonly handleCloseDialog: () => void;
	readonly handleDeleteImage: (image: ImageItem) => void;
	readonly handleFolderDragLeave: () => void;
	readonly handleFolderDragOver: (
		event: DragEvent<HTMLLIElement>,
		folder: string,
	) => void;
	readonly handleFolderDrop: (
		event: DragEvent<HTMLLIElement>,
		folder: string,
	) => void;
	readonly handleMoveSelected: (folder: string) => void;
	readonly handleOpenEdit: (image: ImageItem) => void;
	readonly handleSaveImage: (changes: ImageUpdateInput) => void;
	readonly imageItems: readonly ImageItem[];
	readonly isDeletePending: boolean;
	readonly isDialogOpen: boolean;
	readonly isError: boolean;
	readonly isFiltersOpen: boolean;
	readonly isFoldersError: boolean;
	readonly isFoldersLoading: boolean;
	readonly isLoading: boolean;
	readonly isMovePending: boolean;
	readonly isUpdatePending: boolean;
	readonly matchedFilter: MatchedFilter;
	readonly saveError: string;
	readonly selectedCount: number;
	readonly selectedSrcs: ReadonlySet<string>;
	readonly setFolderFilter: (value: string) => void;
	readonly setIsFiltersOpen: (isOpen: boolean) => void;
	readonly setMatchedFilter: (value: MatchedFilter) => void;
};

const useImagesPageController = (): UseImagesPageControllerResult => {
	const [matchedFilter, setMatchedFilter] = useState<MatchedFilter>("all");
	const [folderFilter, setFolderFilter] = useState("");
	const [isFiltersOpen, setIsFiltersOpen] = useState(false);
	const [editingImage, setEditingImage] = useState<ImageItem | null>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [saveError, setSaveError] = useState("");
	// False once the dialog that started a save or delete is closed, so that the result
	// does not close or mark a dialog opened since.
	const isAwaitingSaveRef = useRef(false);
	// Paths, because an image's position changes when the list reloads.
	const [selectedSrcs, setSelectedSrcs] = useState(() => new Set<string>());
	const [dragOverFolder, setDragOverFolder] = useState<null | string>(null);

	const { setErrorMessage, setMessage } = useSnackbar();

	const { data, error, isError, isLoading } = useImages({
		folder: folderFilter,
		matchedFilter,
	});
	const {
		data: foldersData,
		error: foldersError,
		isError: isFoldersError,
		isLoading: isFoldersLoading,
	} = useImageFolders();

	const handleCloseDialog = useCallback((): void => {
		setIsDialogOpen(false);
		setEditingImage(null);
		setSaveError("");
		isAwaitingSaveRef.current = false;
	}, []);

	// Hidden images would still count as selected, but would not be moved.
	const handleFolderFilterChange = useCallback((value: string): void => {
		setFolderFilter(value);
		setSelectedSrcs(new Set<string>());
	}, []);

	const handleMatchedFilterChange = useCallback(
		(value: MatchedFilter): void => {
			setMatchedFilter(value);
			setSelectedSrcs(new Set<string>());
		},
		[],
	);

	const failChange = (changeError: Error): void => {
		if (isAwaitingSaveRef.current) setSaveError(changeError.message);
		else setErrorMessage(changeError.message);
	};

	const { isPending: isMovePending, moveImages } = useMoveImages(
		(movedCount, skippedCount) => {
			setMessage(describeMoveResult(movedCount, skippedCount));
			setSelectedSrcs(new Set<string>());
		},
		(moveError) => {
			setErrorMessage(moveError.message);
		},
	);

	const { deleteImage, isPending: isDeletePending } = useDeleteImage(
		(response) => {
			setMessage(
				response.deletedFile
					? "Image deleted"
					: "Image entry removed from images index",
			);
			setSelectedSrcs(new Set<string>());
			if (isAwaitingSaveRef.current) handleCloseDialog();
		},
		failChange,
	);

	const { isPending: isUpdatePending, updateImage } = useUpdateImage(() => {
		setMessage("Image updated");
		setSelectedSrcs(new Set<string>());
		if (isAwaitingSaveRef.current) handleCloseDialog();
	}, failChange);

	const imageItems: readonly ImageItem[] = (data?.items ?? []).map(toImageItem);
	const count = imageItems.length;
	const availableFolders = foldersData?.items ?? EMPTY_FOLDERS;
	// The server names the year it lists, such as "Image Folders 2026".
	const foldersTitle = foldersData?.metadata.title ?? "Image Folders";

	const listedSelection = imageItems
		.map((item) => item.src)
		.filter((src) => selectedSrcs.has(src));
	const selectedCount = listedSelection.length;

	const handleCardSelect = useCallback((src: string): void => {
		setSelectedSrcs((current) => {
			const next = new Set(current);
			if (next.has(src)) {
				next.delete(src);
			} else {
				next.add(src);
			}
			return next;
		});
	}, []);

	const handleCardDragStart = useCallback((src: string): void => {
		setSelectedSrcs((current) => {
			return current.has(src) ? current : new Set([src]);
		});
	}, []);

	const handleFolderDragLeave = useCallback((): void => {
		setDragOverFolder(null);
	}, []);

	const handleFolderDragOver = useCallback(
		(event: DragEvent<HTMLLIElement>, folder: string): void => {
			const { dataTransfer } = event;
			if (!isImageDrag(dataTransfer)) return;
			event.preventDefault();
			dataTransfer.dropEffect = "move";
			setDragOverFolder(folder);
		},
		[],
	);

	const handleMoveSelected = useCallback(
		(folder: string): void => {
			if (isMovePending || listedSelection.length === 0) return;

			moveImages({
				imageSrcs: listedSelection,
				targetFolder: folder,
			});
		},
		[isMovePending, listedSelection, moveImages],
	);

	const handleFolderDrop = useCallback(
		(event: DragEvent<HTMLLIElement>, folder: string): void => {
			if (!isImageDrag(event.dataTransfer)) return;
			event.preventDefault();
			setDragOverFolder(null);
			handleMoveSelected(folder);
		},
		[handleMoveSelected],
	);

	const handleOpenEdit = useCallback((image: ImageItem): void => {
		setEditingImage(image);
		setIsDialogOpen(true);
	}, []);

	const handleSaveImage = useCallback(
		(changes: ImageUpdateInput): void => {
			setSaveError("");
			isAwaitingSaveRef.current = true;
			updateImage(changes);
		},
		[updateImage],
	);

	const handleDeleteImage = useCallback(
		(image: ImageItem): void => {
			setSaveError("");
			isAwaitingSaveRef.current = true;
			deleteImage({ src: image.src });
		},
		[deleteImage],
	);

	return {
		availableFolders,
		count,
		dragOverFolder,
		editingImage,
		error,
		folderFilter,
		foldersError,
		foldersTitle,
		handleCardDragStart,
		handleCardSelect,
		handleCloseDialog,
		handleDeleteImage,
		handleFolderDragLeave,
		handleFolderDragOver,
		handleFolderDrop,
		handleMoveSelected,
		handleOpenEdit,
		handleSaveImage,
		imageItems,
		isDeletePending,
		isDialogOpen,
		isError,
		isFiltersOpen,
		isFoldersError,
		isFoldersLoading,
		isLoading,
		isMovePending,
		isUpdatePending,
		matchedFilter,
		saveError,
		selectedCount,
		selectedSrcs,
		setFolderFilter: handleFolderFilterChange,
		setIsFiltersOpen,
		setMatchedFilter: handleMatchedFilterChange,
	};
};

export default useImagesPageController;
