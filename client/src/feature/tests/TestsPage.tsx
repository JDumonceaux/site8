import FilterButton from "@common/button/filter/FilterButton";
import DataState from "@common/data-state/DataState";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import Meta from "@common/meta/Meta";
import TestItemEditDialog from "@feature/tests/edit/dialog/TestItemEditDialog";
import { Activity, type JSX } from "react";
import SectionsGroupsList from "./components/SectionsGroupsList";
import SectionsGroupsSkeleton from "./components/SectionsGroupsSkeleton";
import TestsList from "./components/TestsList";
import TestsSectionsList from "./components/TestsSectionsList";
import TestsSkeleton from "./components/TestsSkeleton";
import useTestsPageController from "./hooks/useTestsPageController";
import TestFiltersDialog from "./TestFiltersDialog";

const TestsPage = (): JSX.Element => {
	const {
		activeError,
		activeIsError,
		activeIsLoading,
		allSections,
		allTags,
		closeDialog,
		deleteItem,
		editingGroupId,
		editingItem,
		editItem,
		filteredSections,
		hasGroupsError,
		isDialogOpen,
		isGrouped,
		isSaving,
		isSectionsLoading,
		isSettingsOpen,
		itemGroupIdMap,
		listItems,
		moveItem,
		openCreateDialog,
		saveError,
		saveItem,
		sectionFilter,
		sectionNames,
		setIsGrouped,
		setIsSettingsOpen,
		setSectionFilter,
		setTagFilter,
		tagFilter,
	} = useTestsPageController();

	const pageTitle = "Quality Code";

	return (
		<>
			<Meta title={pageTitle} />
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<WithSideMenu
					isMenuVisible={isGrouped}
					menu={
						<Activity mode={isGrouped ? "visible" : "hidden"}>
							{isSectionsLoading ? (
								<SectionsGroupsSkeleton />
							) : (
								<SectionsGroupsList
									onMoveItem={moveItem}
									sections={allSections}
								/>
							)}
						</Activity>
					}
				>
					<Layout.PageHeader title={pageTitle}>
						<FilterButton
							aria-label="Filters"
							isActive={sectionFilter !== "all" || tagFilter !== "all"}
							onClick={() => {
								setIsSettingsOpen(true);
							}}
						/>
					</Layout.PageHeader>
					{activeIsLoading ? (
						<TestsSkeleton />
					) : (
						<DataState
							error={activeError}
							errorMessage="Unable to load tests."
							isError={activeIsError}
						>
							<Activity mode={isGrouped ? "visible" : "hidden"}>
								<TestsSectionsList
									error={activeError}
									onAddItem={(groupId) => {
										openCreateDialog(groupId);
									}}
									onEditItem={editItem}
									sections={filteredSections}
								/>
							</Activity>
							<Activity mode={isGrouped ? "hidden" : "visible"}>
								<TestsList
									error={activeError}
									hasGroupsError={hasGroupsError}
									itemGroupIdMap={itemGroupIdMap}
									items={listItems}
									onEditItem={editItem}
								/>
							</Activity>
						</DataState>
					)}
				</WithSideMenu>
			</Layout.Main>
			<TestItemEditDialog
				groupId={editingGroupId}
				isOpen={isDialogOpen}
				isSaving={isSaving}
				item={editingItem}
				key={editingItem?.id ?? "new"}
				onClose={closeDialog}
				onDelete={deleteItem}
				onSave={saveItem}
				saveError={saveError}
			/>
			<TestFiltersDialog
				allTags={allTags}
				isGrouped={isGrouped}
				isOpen={isSettingsOpen}
				onClose={() => {
					setIsSettingsOpen(false);
				}}
				sectionFilter={sectionFilter}
				sectionNames={sectionNames}
				setIsGrouped={setIsGrouped}
				setSectionFilter={setSectionFilter}
				setTagFilter={setTagFilter}
				tagFilter={tagFilter}
			/>
		</>
	);
};

export default TestsPage;
