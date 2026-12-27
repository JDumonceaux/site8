import FilterButton from "@common/button/filter/FilterButton";
import DataState from "@common/data-state/DataState";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import Meta from "@common/meta/Meta";
import { SectionHeading } from "@common/typography/Typography";
import type { JSX } from "react";
import styled from "styled-components";
import ImageEditDialog from "./edit/dialog/ImageEditDialog";
import ImageFiltersDialog from "./ImageFiltersDialog";
import Items from "./Items";
import useImagesPageController from "./useImagesPageController";

const ImagesPage = (): JSX.Element => {
	const {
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
		isUpdatePending,
		matchedFilter,
		saveError,
		selectedCount,
		selectedSrcs,
		setFolderFilter,
		setIsFiltersOpen,
		setMatchedFilter,
	} = useImagesPageController();

	const title = "Images";
	const isFiltered = folderFilter !== "" || matchedFilter !== "all";

	return (
		<>
			<Meta
				description="Browse image files and unmatched image entries."
				title={title}
			/>
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<WithSideMenu
					menu={
						<MenuPanel aria-labelledby="image-folders">
							<FolderTitle id="image-folders">{foldersTitle}</FolderTitle>
							<Hint>
								Select images, then drag them onto a folder or choose the
								folder.
							</Hint>
							<DataState
								error={foldersError}
								errorMessage="Unable to load folders."
								isError={isFoldersError}
								isLoading={isFoldersLoading}
								loadingLines={6}
							>
								{availableFolders.length === 0 ? (
									<Hint>No folders for this year yet.</Hint>
								) : null}
								<FolderList>
									{availableFolders.map((folder) => (
										<FolderItem
											$isDropTarget={dragOverFolder === folder}
											key={folder}
											onDragLeave={handleFolderDragLeave}
											onDragOver={(event) => {
												handleFolderDragOver(event, folder);
											}}
											onDrop={(event) => {
												handleFolderDrop(event, folder);
											}}
										>
											{selectedCount > 0 ? (
												<FolderButton
													aria-label={`Move ${String(selectedCount)} selected ${selectedCount === 1 ? "image" : "images"} to ${folder}`}
													onClick={() => {
														handleMoveSelected(folder);
													}}
													type="button"
												>
													{folder}
												</FolderButton>
											) : (
												folder
											)}
										</FolderItem>
									))}
								</FolderList>
							</DataState>
						</MenuPanel>
					}
				>
					<Layout.PageHeader title={title}>
						<Counts aria-live="polite">
							{count} items · {selectedCount} selected
						</Counts>
						<FilterButton
							aria-label="Filters"
							isActive={isFiltered}
							onClick={() => {
								setIsFiltersOpen(true);
							}}
						/>
					</Layout.PageHeader>
					<DataState
						emptyMessage={
							isFiltered ? "No images match the filters." : "No images yet."
						}
						error={error}
						errorMessage="Unable to load images."
						isEmpty={count === 0}
						isError={isError}
						isLoading={isLoading}
					>
						<Items
							items={imageItems}
							onCardDragStart={handleCardDragStart}
							onCardEdit={handleOpenEdit}
							onCardSelect={handleCardSelect}
							selectedSrcs={selectedSrcs}
						/>
					</DataState>
				</WithSideMenu>
			</Layout.Main>
			<ImageEditDialog
				availableFolders={availableFolders}
				image={editingImage}
				isDeleting={isDeletePending}
				isOpen={isDialogOpen}
				isSaving={isUpdatePending}
				key={editingImage?.src ?? ""}
				onClose={handleCloseDialog}
				onDelete={handleDeleteImage}
				onSave={handleSaveImage}
				saveError={saveError}
			/>
			<ImageFiltersDialog
				availableFolders={availableFolders}
				folderFilter={folderFilter}
				isOpen={isFiltersOpen}
				matchedFilter={matchedFilter}
				onClose={() => {
					setIsFiltersOpen(false);
				}}
				setFolderFilter={setFolderFilter}
				setMatchedFilter={setMatchedFilter}
			/>
		</>
	);
};

export default ImagesPage;

const MenuPanel = styled.section`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 12px;
  border-radius: var(--md-sys-shape-corner-large);
  background: var(--md-sys-color-surface-container-low);
`;

const FolderTitle = styled(SectionHeading)`
  margin: 0 4px;
`;

const Hint = styled.div`
  margin: 0 4px 8px;
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-small-size);
  line-height: var(--md-sys-typescale-body-small-line-height);
`;

const Counts = styled.span`
  color: var(--md-sys-color-on-surface-variant);
  font-size: var(--md-sys-typescale-body-medium-size);
`;

const FolderList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const FolderButton = styled.button`
  align-self: stretch;
  flex: 1;
  margin: 0 -16px;
  padding: 0 16px;
  border: none;
  border-radius: inherit;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;

  &:hover {
    background-color: color-mix(
      in srgb,
      var(--md-sys-color-on-surface) 8%,
      transparent
    );
  }

  &:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary);
    outline-offset: -3px;
  }
`;

const FolderItem = styled.li<{ $isDropTarget: boolean }>`
  min-height: 40px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border: 1px dashed
    ${({ $isDropTarget }) =>
			$isDropTarget ? "var(--md-sys-color-primary)" : "transparent"};
  border-radius: var(--md-sys-shape-corner-full);
  background-color: ${({ $isDropTarget }) =>
		$isDropTarget ? "var(--md-sys-color-secondary-container)" : "transparent"};
  color: ${({ $isDropTarget }) =>
		$isDropTarget
			? "var(--md-sys-color-on-secondary-container)"
			: "var(--md-sys-color-on-surface-variant)"};
  font-size: var(--md-sys-typescale-label-large-size);
  font-weight: var(--md-sys-typescale-label-large-weight);
  transition:
    background-color var(--md-sys-motion-duration-short-3)
      var(--md-sys-motion-easing-standard),
    border-color var(--md-sys-motion-duration-short-3)
      var(--md-sys-motion-easing-standard);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }

  @media (forced-colors: active) {
    border-color: ${({ $isDropTarget }) =>
			$isDropTarget ? "Highlight" : "transparent"};
  }
`;
