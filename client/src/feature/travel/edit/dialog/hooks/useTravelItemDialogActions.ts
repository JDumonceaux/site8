import type { Place } from "@site8/shared";
import { useCallback } from "react";
import {
	type PlaceFormValues,
	toPlaceFormData,
	toPlaceToSave,
} from "../utils/placeFormMapper";

type PlaceValidationData = ReturnType<typeof toPlaceFormData>;

type UseTravelItemDialogActionsArgs = {
	readonly clearErrors: () => void;
	readonly formValues: PlaceFormValues;
	readonly item: null | Place;
	readonly onClose: () => void;
	readonly onCopy?: (editedItem: Place) => void;
	readonly onDelete?: (itemId: number) => void;
	readonly onSave: (updatedItem: Place) => void;
	readonly validate: (data: PlaceValidationData) => boolean;
};

type UseTravelItemDialogActionsResult = {
	readonly handleCancel: () => void;
	readonly handleCopy: () => void;
	readonly handleDelete: () => void;
	readonly handleSave: () => void;
};

export const useTravelItemDialogActions = ({
	clearErrors,
	formValues,
	item,
	onClose,
	onCopy,
	onDelete,
	onSave,
	validate,
}: UseTravelItemDialogActionsArgs): UseTravelItemDialogActionsResult => {
	/**
	 * The place as the form shows it, or undefined when it is not valid.
	 */
	const getValidPlace = useCallback(
		(): Place | undefined =>
			validate(toPlaceFormData(formValues))
				? toPlaceToSave(item, formValues)
				: undefined,
		[formValues, item, validate],
	);

	const handleSave = useCallback(() => {
		const place = getValidPlace();
		if (place) onSave(place);
	}, [getValidPlace, onSave]);

	const handleCancel = useCallback(() => {
		clearErrors();
		onClose();
	}, [clearErrors, onClose]);

	const handleDelete = useCallback(() => {
		if (
			!item ||
			!onDelete ||
			// eslint-disable-next-line no-alert -- native confirm is the intended delete prompt; swapping in ConfirmationDialog would change the UI flow
			!globalThis.confirm(
				`Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
			)
		) {
			return;
		}

		onDelete(item.id);
	}, [item, onDelete]);

	const handleCopy = useCallback(() => {
		if (!item || !onCopy) return;

		// The server adds the stored images and urls to the copy.
		const place = getValidPlace();
		if (place) onCopy(place);
	}, [getValidPlace, item, onCopy]);

	return {
		handleCancel,
		handleCopy,
		handleDelete,
		handleSave,
	};
};
