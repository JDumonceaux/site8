import { apiClient } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type MoveImagesParams = {
	readonly imageSrcs: readonly string[];
	readonly targetFolder: string;
};

export type UseMoveImagesResult = {
	readonly isPending: boolean;
	readonly moveImages: (params: MoveImagesParams) => void;
};

const useMoveImages = (
	onSuccess?: (movedCount: number, skippedCount: number) => void,
	onError?: (error: Error) => void,
): UseMoveImagesResult => {
	type MoveImagesResponse = {
		readonly movedCount: number;
		readonly ok: boolean;
		readonly skippedSrcs?: readonly string[];
	};
	const queryClient = useQueryClient();

	const { isPending, mutate: moveImages } = useMutation({
		mutationFn: async (
			params: MoveImagesParams,
		): Promise<MoveImagesResponse> => {
			return apiClient.post<MoveImagesResponse>(
				ServiceUrl.ENDPOINT_IMAGES_MOVE,
				{
					imageSrcs: params.imageSrcs,
					targetFolder: params.targetFolder,
				},
			);
		},
		onError: (error) => {
			const resolvedError =
				error instanceof Error ? error : new Error(String(error));
			onError?.(resolvedError);
		},
		onSuccess: (response) => {
			void queryClient.invalidateQueries({ queryKey: ["images"] });
			void queryClient.invalidateQueries({ queryKey: ["images", "all"] });
			void queryClient.invalidateQueries({ queryKey: ["images", "matched"] });
			void queryClient.invalidateQueries({
				queryKey: ["images", "folders-2025"],
			});
			onSuccess?.(response.movedCount, response.skippedSrcs?.length ?? 0);
		},
	});

	return {
		isPending,
		moveImages,
	};
};

export default useMoveImages;
