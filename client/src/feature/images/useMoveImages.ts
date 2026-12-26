import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type MoveImagesParams = {
	readonly imageSrcs: readonly string[];
	readonly targetFolder: string;
};

type UseMoveImagesResult = {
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
			onError?.(new Error(describeRequestError(error), { cause: error }));
		},
		onSuccess: (response) => {
			void queryClient.invalidateQueries({ queryKey: ["images"] });
			// Places hold the paths of their images.
			void queryClient.invalidateQueries({ queryKey: ["travel"] });
			onSuccess?.(response.movedCount, response.skippedSrcs?.length ?? 0);
		},
	});

	return {
		isPending,
		moveImages,
	};
};

export default useMoveImages;
