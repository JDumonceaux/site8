import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import type { ImageMoveInput, ImageMoveResponse } from "@site8/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UseMoveImagesResult = {
	readonly isPending: boolean;
	readonly moveImages: (params: ImageMoveInput) => void;
};

const useMoveImages = (
	onSuccess?: (movedCount: number, skippedCount: number) => void,
	onError?: (error: Error) => void,
): UseMoveImagesResult => {
	const queryClient = useQueryClient();

	const { isPending, mutate: moveImages } = useMutation({
		mutationFn: async (params: ImageMoveInput): Promise<ImageMoveResponse> => {
			return apiClient.post<ImageMoveResponse>(
				ServiceUrl.ENDPOINT_IMAGES_MOVE,
				{
					imageSrcs: params.imageSrcs,
					targetFolder: params.targetFolder,
				},
			);
		},
		onError: (error) => {
			onError?.(new Error(describeRequestError(error), { cause: error }));
		},
		onSuccess: (response) => {
			void queryClient.invalidateQueries({ queryKey: ["images"] });
			// Places hold the paths of their images.
			void queryClient.invalidateQueries({ queryKey: ["travel"] });
			onSuccess?.(response.movedCount, response.skippedSrcs.length);
		},
	});

	return {
		isPending,
		moveImages,
	};
};

export default useMoveImages;
