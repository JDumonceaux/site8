import useSnackbar from "@common/snackbar/useSnackbar";
import type { Test, TestSection, TestsSection } from "@site8/shared";
import { useCallback, useEffect, useMemo, useState } from "react";
import useTestMutations from "../useTestMutations";
import useTests from "../useTests";
import useTestsList from "../useTestsList";
import useTestsSections from "../useTestsSections";
import { useTestFilters } from "./useTestFilters";

type UseTestsPageControllerResult = {
	readonly activeError: Error | null;
	readonly activeIsError: boolean;
	readonly activeIsLoading: boolean;
	readonly allSections: readonly TestsSection[];
	readonly allTags: readonly string[];
	readonly closeDialog: () => void;
	readonly deleteItem: (itemId: number) => void;
	readonly editingGroupId: null | number;
	readonly editingItem: null | Test;
	readonly editItem: (item: Test, groupId: number) => void;
	readonly filteredSections: readonly TestSection[];
	readonly hasGroupsError: boolean;
	readonly isDialogOpen: boolean;
	readonly isGrouped: boolean;
	readonly isSaving: boolean;
	readonly isSectionsLoading: boolean;
	readonly isSettingsOpen: boolean;
	readonly itemGroupIdMap: ReadonlyMap<number, number>;
	readonly listItems: readonly Test[];
	readonly moveItem: (
		itemId: number,
		newGroupId: number,
		currentGroupId: number,
	) => void;
	readonly openCreateDialog: (groupId: number) => void;
	readonly saveItem: (updatedItem: Test, groupId: number) => void;
	readonly sectionFilter: string;
	readonly sectionNames: readonly string[];
	readonly setIsGrouped: (isGroupedView: boolean) => void;
	readonly setIsSettingsOpen: (isOpen: boolean) => void;
	readonly setSectionFilter: (value: string) => void;
	readonly setTagFilter: (value: string) => void;
	readonly tagFilter: string;
};

const normalizeError = (error: unknown): Error | null => {
	return error instanceof Error ? error : null;
};

const useTestsPageController = (): UseTestsPageControllerResult => {
	const {
		data: groupedData,
		error: groupedError,
		isError: isGroupedError,
		isLoading: isGroupedLoading,
	} = useTests();
	const {
		data: listData,
		error: listError,
		isError: isListError,
		isLoading: isListLoading,
	} = useTestsList();
	const { data: sectionsData, isLoading: isSectionsLoading } =
		useTestsSections();

	const [editingItem, setEditingItem] = useState<null | Test>(null);
	const [editingGroupId, setEditingGroupId] = useState<null | number>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	const [isSettingsOpen, setIsSettingsOpen] = useState(false);
	const [isGrouped, setIsGrouped] = useState(() => {
		try {
			const stored = localStorage.getItem("testsViewGrouped");
			return stored !== "false";
		} catch {
			return true;
		}
	});

	const { setErrorMessage, setMessage } = useSnackbar();

	useEffect(() => {
		try {
			localStorage.setItem("testsViewGrouped", String(isGrouped));
		} catch {
			// localStorage unavailable (e.g. private browsing — degrade gracefully)
		}
	}, [isGrouped]);

	const sections = useMemo(
		() => groupedData?.sections ?? [],
		[groupedData?.sections],
	);

	const allSections = useMemo<TestsSection[]>(
		() => sectionsData?.items ?? [],
		[sectionsData?.items],
	);

	const listItems = useMemo<readonly Test[]>(
		() => listData?.items ?? [],
		[listData?.items],
	);

	const {
		allTags,
		filteredSections,
		sectionFilter,
		sectionNames,
		setSectionFilter,
		setTagFilter,
		tagFilter,
	} = useTestFilters(sections);

	const itemGroupIdMap = useMemo(() => {
		const map = new Map<number, number>();
		for (const section of sections) {
			const groups = section.groups ?? [];
			for (const group of groups) {
				const items = group.items ?? [];
				for (const item of items) {
					map.set(item.id, group.id);
				}
			}
		}
		return map;
	}, [sections]);

	const activeError = normalizeError(isGrouped ? groupedError : listError);
	const isActiveIsError = isGrouped ? isGroupedError : isListError;
	const isActiveIsLoading = isGrouped ? isGroupedLoading : isListLoading;

	const closeDialog = useCallback(() => {
		setIsDialogOpen(false);
		setEditingItem(null);
		setEditingGroupId(null);
	}, []);

	const { createTest, deleteTest, isSaving, moveTest, updateTest } =
		useTestMutations({
			onCreateError: (error: Error) => {
				setMessage(`Failed to add item: ${error.message}`);
			},
			onCreateSuccess: () => {
				setMessage("Item added successfully");
				closeDialog();
			},
			onDeleteError: (error: Error) => {
				setMessage(`Failed to delete item: ${error.message}`);
			},
			onDeleteSuccess: () => {
				setMessage("Item deleted successfully");
				closeDialog();
			},
			onMoveError: (error: Error) => {
				setErrorMessage(`Failed to move item: ${error.message}`);
			},
			onMoveSuccess: () => {
				setMessage("Item moved successfully");
			},
			onUpdateError: (error: Error) => {
				setMessage(`Failed to update item: ${error.message}`);
			},
			onUpdateSuccess: () => {
				setMessage("Item updated successfully");
				closeDialog();
			},
		});

	const editItem = useCallback((item: Test, groupId: number) => {
		setEditingItem(item);
		setEditingGroupId(groupId);
		setIsDialogOpen(true);
	}, []);

	const openCreateDialog = useCallback((groupId: number) => {
		setEditingItem(null);
		setEditingGroupId(groupId);
		setIsDialogOpen(true);
	}, []);

	const saveItem = useCallback(
		(updatedItem: Test, groupId: number) => {
			if (updatedItem.id === 0) {
				createTest({ groupId, item: updatedItem });
				return;
			}

			updateTest({ groupId, item: updatedItem });
		},
		[createTest, updateTest],
	);

	const deleteItem = useCallback(
		(itemId: number) => {
			deleteTest(itemId);
		},
		[deleteTest],
	);

	const moveItem = useCallback(
		(itemId: number, newGroupId: number, currentGroupId: number) => {
			moveTest({ currentGroupId, itemId, newGroupId });
		},
		[moveTest],
	);

	return {
		activeError,
		activeIsError: isActiveIsError,
		activeIsLoading: isActiveIsLoading,
		allSections,
		allTags,
		closeDialog,
		deleteItem,
		editingGroupId,
		editingItem,
		editItem,
		filteredSections,
		// Groups that loaded earlier still apply when a refresh fails.
		hasGroupsError: isGroupedError && groupedData === undefined,
		isDialogOpen,
		isGrouped,
		isSaving,
		isSectionsLoading,
		isSettingsOpen,
		itemGroupIdMap,
		listItems,
		moveItem,
		openCreateDialog,
		saveItem,
		sectionFilter,
		sectionNames,
		setIsGrouped,
		setIsSettingsOpen,
		setSectionFilter,
		setTagFilter,
		tagFilter,
	};
};

export default useTestsPageController;
