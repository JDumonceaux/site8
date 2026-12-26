import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type DeleteImageParams = {
	readonly src: string;
};

type DeleteImageResponse = {
	readonly deletedFile: boolean;
	readonly ok: boolean;
	readonly removedEntries: number;
};

type UseDeleteImageResult = {
	readonly deleteImage: (params: DeleteImageParams) => void;
	readonly isPending: boolean;
};

const useDeleteImage = (
	onSuccess?: (response: DeleteImageResponse) => void,
	onError?: (error: Error) => void,
): UseDeleteImageResult => {
	const queryClient = useQueryClient();

	const { isPending, mutate: deleteImage } = useMutation({
		mutationFn: async (
			params: DeleteImageParams,
		): Promise<DeleteImageResponse> => {
			const sourceQuery = encodeURIComponent(params.src);
			return apiClient.delete<DeleteImageResponse>(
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
