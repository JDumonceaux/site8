import { apiClient, toReadableError } from "@lib/api";
import type { Place } from "@site8/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
	getPlaceSaveRequest,
	getPlaceUrl,
	toPlaceRequestBody,
} from "./travelRequests";

type UseTravelMutationsOptions = {
	onCopyError?: (error: Error) => void;
	onCopySuccess?: () => void;
	onDeleteError?: (error: Error) => void;
	onDeleteSuccess?: () => void;
	onUpdateError?: (error: Error) => void;
	// isNewPlace is true when the save added a place.
	onUpdateSuccess?: (isNewPlace: boolean) => void;
};

type UseTravelMutationsReturn = {
	// Copies the stored place with the edited fields applied to the copy.
	copyPlace: (editedItem: Place) => void;
	deletePlace: (itemId: number) => void;
	// True while a save, copy or delete is in progress.
	isSaving: boolean;
	savePlace: (item: Place) => void;
};

/**
 * Custom hook for travel place mutations (create, update, copy, delete).
 * Provides mutation functions with automatic cache invalidation.
 */
const useTravelMutations = ({
	onCopyError,
	onCopySuccess,
	onDeleteError,
	onDeleteSuccess,
	onUpdateError,
	onUpdateSuccess,
}: UseTravelMutationsOptions = {}): UseTravelMutationsReturn => {
	const queryClient = useQueryClient();

	const invalidateTravel = (): void => {
		void queryClient.invalidateQueries({ queryKey: ["travel"] });
		void queryClient.invalidateQueries({ queryKey: ["travel-menu"] });
	};

	const { isPending: isSavePending, mutate: savePlace } = useMutation({
		mutationFn: async (item: Place) => {
			const { method, url } = getPlaceSaveRequest(item);
			const body = toPlaceRequestBody(item);
			return method === "post"
				? apiClient.post(url, body)
				: apiClient.put(url, body);
		},
		onError: (error: Error) => {
			onUpdateError?.(toReadableError(error));
		},
		onSuccess: (_response, item) => {
			invalidateTravel();
			onUpdateSuccess?.(getPlaceSaveRequest(item).method === "post");
		},
	});

	const { isPending: isCopyPending, mutate: copyPlace } = useMutation({
		mutationFn: async (editedItem: Place) => {
			return apiClient.post(
				`${getPlaceUrl(editedItem.id)}/copy`,
				toPlaceRequestBody(editedItem),
			);
		},
		onError: (error: Error) => {
			onCopyError?.(toReadableError(error));
		},
		onSuccess: () => {
			invalidateTravel();
			onCopySuccess?.();
		},
	});

	const { isPending: isDeletePending, mutate: deletePlace } = useMutation({
		mutationFn: async (itemId: number) => {
			return apiClient.delete(getPlaceUrl(itemId));
		},
		onError: (error: Error) => {
			onDeleteError?.(toReadableError(error));
		},
		onSuccess: () => {
			invalidateTravel();
			onDeleteSuccess?.();
		},
	});

	return {
		copyPlace,
		deletePlace,
		isSaving: isSavePending || isCopyPending || isDeletePending,
		savePlace,
	};
};

export default useTravelMutations;
