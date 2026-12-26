import useSnackbar from "@common/snackbar/useSnackbar";
import type { ImageFile } from "@site8/shared";
import type { ImageItem } from "@types";
import { type DragEvent, useCallback, useRef, useState } from "react";
import { describeMoveResult } from "./describeMoveResult";
import useDeleteImage from "./useDeleteImage";
import useImageFolders from "./useImageFolders";
import useImages, { type MatchedFilter } from "./useImages";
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
	readonly handleCardDragStart: (imageId: number) => void;
	readonly handleCardSelect: (imageId: number) => void;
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
	readonly handleSaveImage: (
		image: ImageItem,
		targetFolder: string,
		targetFileName: string,
		description: string,
		imageTitle: string | undefined,
	) => void;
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
	readonly selectedImageIds: Set<number>;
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
	// False once the dialog that started a save is closed, so that the result
	// does not close or mark a dialog opened since.
	const isAwaitingSaveRef = useRef(false);
	const [selectedImageIds, setSelectedImageIds] = useState(
		() => new Set<number>(),
	);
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
		setSelectedImageIds(new Set<number>());
	}, []);

	const handleMatchedFilterChange = useCallback(
		(value: MatchedFilter): void => {
			setMatchedFilter(value);
			setSelectedImageIds(new Set<number>());
		},
		[],
	);

	const { isPending: isMovePending, moveImages } = useMoveImages(
		(movedCount, skippedCount) => {
			setMessage(describeMoveResult(movedCount, skippedCount));
			setSelectedImageIds(new Set<number>());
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
			setSelectedImageIds(new Set<number>());
		},
		(imageDeleteError) => {
			setErrorMessage(imageDeleteError.message);
		},
	);

	const { isPending: isUpdatePending, updateImage } = useUpdateImage(
		() => {
			setMessage("Image updated");
			setSelectedImageIds(new Set<number>());
			if (isAwaitingSaveRef.current) handleCloseDialog();
		},
		(renameError) => {
			if (isAwaitingSaveRef.current) setSaveError(renameError.message);
			else setErrorMessage(renameError.message);
		},
	);

	const imageItems: readonly ImageItem[] = (data?.items ?? []).map(toImageItem);
	const count = imageItems.length;
	const selectedCount = selectedImageIds.size;
	const availableFolders = foldersData?.items ?? EMPTY_FOLDERS;
	// The server names the year it lists, such as "Image Folders 2026".
	const foldersTitle = foldersData?.metadata.title ?? "Image Folders";

	const selectedImageSrcs = imageItems
		.filter((item) => selectedImageIds.has(item.seq))
		.map((item) => item.src);

	const handleCardSelect = useCallback((imageId: number): void => {
		setSelectedImageIds((current) => {
			const next = new Set(current);
			if (next.has(imageId)) {
				next.delete(imageId);
			} else {
				next.add(imageId);
			}
			return next;
		});
	}, []);

	const handleCardDragStart = useCallback((imageId: number): void => {
		setSelectedImageIds((current) => {
			return current.has(imageId) ? current : new Set([imageId]);
		});
	}, []);

	const handleFolderDragLeave = useCallback((): void => {
		setDragOverFolder(null);
	}, []);

	const handleFolderDragOver = useCallback(
		(event: DragEvent<HTMLLIElement>, folder: string): void => {
			event.preventDefault();
			const { dataTransfer } = event;
			dataTransfer.dropEffect = "move";
			setDragOverFolder(folder);
		},
		[],
	);

	const handleMoveSelected = useCallback(
		(folder: string): void => {
			if (isMovePending || selectedImageSrcs.length === 0) return;

			moveImages({
				imageSrcs: selectedImageSrcs,
				targetFolder: folder,
			});
		},
		[isMovePending, moveImages, selectedImageSrcs],
	);

	const handleFolderDrop = useCallback(
		(event: DragEvent<HTMLLIElement>, folder: string): void => {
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
		(
			image: ImageItem,
			targetFolder: string,
			targetFileName: string,
			description: string,
			imageTitle: string | undefined,
		): void => {
			isAwaitingSaveRef.current = true;
			updateImage({
				description,
				src: image.src,
				targetFileName,
				targetFolder,
				title: imageTitle,
			});
		},
		[updateImage],
	);

	const handleDeleteImage = useCallback(
		(image: ImageItem): void => {
			deleteImage({ src: image.src });
			handleCloseDialog();
		},
		[deleteImage, handleCloseDialog],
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
		selectedImageIds,
		setFolderFilter: handleFolderFilterChange,
		setIsFiltersOpen,
		setMatchedFilter: handleMatchedFilterChange,
	};
};

export default useImagesPageController;
