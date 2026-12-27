import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import type { ImageUpdateInput, ImageUpdateResponse } from "@site8/shared";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UseUpdateImageResult = {
	readonly isPending: boolean;
	readonly updateImage: (changes: ImageUpdateInput) => void;
};

const useUpdateImage = (
	onSuccess?: (response: ImageUpdateResponse) => void,
	onError?: (error: Error) => void,
): UseUpdateImageResult => {
	const queryClient = useQueryClient();

	const { isPending, mutate: updateImage } = useMutation({
		mutationFn: async (
			changes: ImageUpdateInput,
		): Promise<ImageUpdateResponse> => {
			return apiClient.put<ImageUpdateResponse>(
				ServiceUrl.ENDPOINT_IMAGE_UPDATE,
				changes,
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
		isPending,
		updateImage,
	};
};

export default useUpdateImage;
