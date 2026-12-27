import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import type { ImageDeleteResponse } from "@site8/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type DeleteImageParams = {
	readonly src: string;
};

type UseDeleteImageResult = {
	readonly deleteImage: (params: DeleteImageParams) => void;
	readonly isPending: boolean;
};

const useDeleteImage = (
	onSuccess?: (response: ImageDeleteResponse) => void,
	onError?: (error: Error) => void,
): UseDeleteImageResult => {
	const queryClient = useQueryClient();

	const { isPending, mutate: deleteImage } = useMutation({
		mutationFn: async (
			params: DeleteImageParams,
		): Promise<ImageDeleteResponse> => {
			const sourceQuery = encodeURIComponent(params.src);
			return apiClient.delete<ImageDeleteResponse>(
				`${ServiceUrl.ENDPOINT_IMAGE_DELETE}?src=${sourceQuery}`,
			);
		},
		onError: (error) => {
			onError?.(new Error(describeRequestError(error), { cause: error }));
		},
		onSuccess: (response) => {
			void queryClient.invalidateQueries({ queryKey: ["images"] });
			// Places hold the paths of their images.
			void queryClient.invalidateQueries({ queryKey: ["travel"] });
			onSuccess?.(response);
		},
	});

	return {
		deleteImage,
		isPending,
	};
};

export default useDeleteImage;
