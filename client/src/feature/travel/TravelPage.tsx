import IconButton from "@common/button/icon-button/IconButton";
import DataState from "@common/data-state/DataState";
import { AddIcon } from "@common/icons";
import Layout from "@common/layout/Layout";
import WithSideMenu from "@common/layout/WithSideMenu";
import Meta from "@common/meta/Meta";
import useSnackbar from "@common/snackbar/useSnackbar";
import { SectionHeading } from "@common/typography/Typography";
import type { Place } from "@site8/shared";
import { type JSX, useCallback, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import styled from "styled-components";
import TravelItemEditDialog from "./edit/dialog/TravelItemEditDialog";
import Items from "./Items";
import Skeleton from "./Skeleton";
import TravelMenu from "./TravelMenu";
import type { TravelRouteParams } from "./travelRouteParams";
import useTravel from "./useTravel";
import { useTravelFiltering } from "./useTravelFiltering";
import useTravelMutations from "./useTravelMutations";

const TravelPage = (): JSX.Element => {
	const { city, country, item } = useParams<TravelRouteParams>();

	const { data, error, isError, isLoading, refetch } = useTravel();
	const { setErrorMessage, setMessage } = useSnackbar();
	const [editingItem, setEditingItem] = useState<null | Place>(null);
	const [isDialogOpen, setIsDialogOpen] = useState(false);
	// Shown inside the dialog, where a snackbar would cover its buttons.
	const [saveError, setSaveError] = useState("");
	// False once the dialog that started a save is closed, so that the result
	// does not close or mark a dialog opened since.
	const isAwaitingSaveRef = useRef(false);

	const { filteredData, pageTitle, sortedCountryGroups } = useTravelFiltering({
		city,
		country,
		data,
		item,
	});

	const handleCloseDialog = useCallback(() => {
		setIsDialogOpen(false);
		setEditingItem(null);
		setSaveError("");
		isAwaitingSaveRef.current = false;
	}, []);

	const finishSave = (message: string): void => {
		setMessage(message);
		if (isAwaitingSaveRef.current) handleCloseDialog();
	};

	const failSave = (message: string): void => {
		if (isAwaitingSaveRef.current) setSaveError(message);
		else setErrorMessage(message);
	};

	const { copyPlace, deletePlace, isSaving, savePlace } = useTravelMutations({
		onCopyError: (copyError: Error) => {
			failSave(`Failed to copy place: ${copyError.message}`);
		},
		onCopySuccess: () => {
			finishSave("Place copied successfully");
		},
		onDeleteError: (placeDeleteError: Error) => {
			const errorMessage =
				placeDeleteError instanceof Error
					? placeDeleteError.message
					: "Unknown error";
			failSave(`Failed to delete place: ${errorMessage}`);
		},
		onDeleteSuccess: () => {
			finishSave("Place deleted successfully");
		},
		onUpdateError: (updateError: Error) => {
			const errorMessage =
				updateError instanceof Error ? updateError.message : "Unknown error";
			failSave(`Failed to save place: ${errorMessage}`);
		},
		onUpdateSuccess: (isNewPlace: boolean) => {
			finishSave(
				isNewPlace ? "Place added successfully" : "Place updated successfully",
			);
		},
	});

	const handleSaveItem = useCallback(
		(updatedItem: Place) => {
			setSaveError("");
			isAwaitingSaveRef.current = true;
			savePlace(updatedItem);
		},
		[savePlace],
	);

	const handleCopyItem = useCallback(
		(editedItem: Place) => {
			setSaveError("");
			isAwaitingSaveRef.current = true;
			copyPlace(editedItem);
		},
		[copyPlace],
	);

	const handleDeleteItem = useCallback(
		(itemId: number) => {
			setSaveError("");
			isAwaitingSaveRef.current = true;
			deletePlace(itemId);
		},
		[deletePlace],
	);

	const handleAddNew = useCallback(() => {
		setEditingItem(null);
		setIsDialogOpen(true);
	}, []);

	const handleEditItem = useCallback((placeToEdit: Place) => {
		setEditingItem(placeToEdit);
		setIsDialogOpen(true);
	}, []);

	return (
		<>
			<Meta
				description="Explore amazing destinations around the world."
				title={pageTitle}
			/>
			<Layout.Main hasLeftMargin={true} hasRightMargin={true}>
				<WithSideMenu menu={<TravelMenu />}>
					<Layout.PageHeader title={pageTitle}>
						<IconButton aria-label="Add new place" onClick={handleAddNew}>
							<AddIcon />
						</IconButton>
					</Layout.PageHeader>
					{isLoading ? (
						<Skeleton />
					) : (
						<DataState
							emptyMessage={
								country ? "No places found here." : "No places yet."
							}
							error={error}
							errorMessage="Unable to load travel destinations."
							isEmpty={filteredData?.items?.length === 0}
							isError={isError}
							onRetry={refetch}
						>
							{sortedCountryGroups == null ? (
								<Items data={filteredData} onEdit={handleEditItem} />
							) : (
								sortedCountryGroups.map(({ countryName, data: groupData }) => (
									<CountryGroup key={countryName}>
										<CountryHeading>{countryName}</CountryHeading>
										<Items data={groupData} onEdit={handleEditItem} />
									</CountryGroup>
								))
							)}
						</DataState>
					)}
				</WithSideMenu>
			</Layout.Main>
			<TravelItemEditDialog
				isOpen={isDialogOpen}
				isSaving={isSaving}
				item={editingItem}
				key={editingItem?.id ?? "new"}
				onClose={handleCloseDialog}
				onCopy={handleCopyItem}
				onDelete={handleDeleteItem}
				onSave={handleSaveItem}
				saveError={saveError}
			/>
		</>
	);
};

export default TravelPage;

const CountryGroup = styled.section`
  margin-bottom: 2rem;
`;

const CountryHeading = styled(SectionHeading)`
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--md-sys-color-outline-variant);
  color: var(--md-sys-color-on-surface);
  font-size: var(--md-sys-typescale-title-large-size);
  line-height: var(--md-sys-typescale-title-large-line-height);
`;
