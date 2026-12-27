import { apiClient, toReadableError } from "@lib/api";
import { ENDPOINT_TEST, ServiceUrl } from "@lib/utils/constants";
import type { Test } from "@site8/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toTestUpdateBody } from "./testRequests";

type MoveTestParams = {
	currentGroupId: number;
	itemId: number;
	newGroupId: number;
};

type UseTestMutationsOptions = {
	onCreateError?: (error: Error) => void;
	onCreateSuccess?: () => void;
	onDeleteError?: (error: Error) => void;
	onDeleteSuccess?: () => void;
	onMoveError?: (error: Error) => void;
	onMoveSuccess?: () => void;
	onUpdateError?: (error: Error) => void;
	onUpdateSuccess?: () => void;
};

type UseTestMutationsReturn = {
	createTest: (params: { groupId: number; item: Test }) => void;
	deleteTest: (itemId: number) => void;
	// True while a create, update or delete is in progress.
	isSaving: boolean;
	moveTest: (params: MoveTestParams) => void;
	updateTest: (params: { groupId: number; item: Test }) => void;
};

/**
 * Custom hook for test item mutations (update, delete, move).
 * Provides mutation functions with automatic cache invalidation.
 */
const useTestMutations = ({
	onCreateError,
	onCreateSuccess,
	onDeleteError,
	onDeleteSuccess,
	onMoveError,
	onMoveSuccess,
	onUpdateError,
	onUpdateSuccess,
}: UseTestMutationsOptions = {}): UseTestMutationsReturn => {
	const queryClient = useQueryClient();

	const { isPending: isCreatePending, mutate: createTest } = useMutation({
		mutationFn: async ({ groupId, item }: { groupId: number; item: Test }) => {
			return apiClient.post(ServiceUrl.ENDPOINT_TESTS, {
				groupId,
				item: {
					code: item.code,
					comments: item.comments,
					name: item.name,
					tags: item.tags,
				},
			});
		},
		onError: (error: Error) => {
			if (onCreateError) {
				onCreateError(toReadableError(error));
			}
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["tests"] });
			if (onCreateSuccess) {
				onCreateSuccess();
			}
		},
	});

	const { isPending: isUpdatePending, mutate: updateTest } = useMutation({
		mutationFn: async ({ groupId, item }: { groupId: number; item: Test }) => {
			return apiClient.put(
				ENDPOINT_TEST(item.id),
				toTestUpdateBody(groupId, item),
			);
		},
		onError: (error: Error) => {
			if (onUpdateError) {
				onUpdateError(toReadableError(error));
			}
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["tests"] });
			if (onUpdateSuccess) {
				onUpdateSuccess();
			}
		},
	});

	const { isPending: isDeletePending, mutate: deleteTest } = useMutation({
		mutationFn: async (itemId: number) => {
			return apiClient.delete(ENDPOINT_TEST(itemId));
		},
		onError: (error: Error) => {
			if (onDeleteError) {
				onDeleteError(toReadableError(error));
			}
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ["tests"] });
			if (onDeleteSuccess) {
				onDeleteSuccess();
			}
		},
	});

	const { mutate: moveTest } = useMutation({
		mutationFn: async (params: MoveTestParams) => {
			if (params.newGroupId === params.currentGroupId) {
				return null;
			}

			return apiClient.put(ENDPOINT_TEST(params.itemId), {
				groupId: params.newGroupId,
				item: {},
			});
		},
		onError: (error: Error) => {
			if (onMoveError) {
				onMoveError(toReadableError(error));
			}
		},
		onSuccess: (data) => {
			if (data === null) {
				return;
			}

			void queryClient.invalidateQueries({ queryKey: ["tests"] });
			if (onMoveSuccess) {
				onMoveSuccess();
			}
		},
	});

	return {
		createTest,
		deleteTest,
		isSaving: isCreatePending || isUpdatePending || isDeletePending,
		moveTest,
		updateTest,
	};
};

export default useTestMutations;
