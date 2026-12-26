import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type UpdateImageParams = {
	readonly description?: string;
	readonly src: string;
	readonly targetFileName: string;
	readonly targetFolder?: string;
	/**
	Left out to keep the stored title as it is
	*/
	readonly title?: string;
};

type UpdateImageResponse = {
	readonly id: number;
	readonly ok: boolean;
	readonly src: string;
};

type UseUpdateImageResult = {
	readonly isPending: boolean;
	readonly updateImage: (params: UpdateImageParams) => void;
};

const useUpdateImage = (
	onSuccess?: (response: UpdateImageResponse) => void,
	onError?: (error: Error) => void,
): UseUpdateImageResult => {
	const queryClient = useQueryClient();

	const { isPending, mutate: updateImage } = useMutation({
		mutationFn: async (
			params: UpdateImageParams,
		): Promise<UpdateImageResponse> => {
			return apiClient.put<UpdateImageResponse>(
				ServiceUrl.ENDPOINT_IMAGE_UPDATE,
				{
					description: params.description,
					src: params.src,
					targetFileName: params.targetFileName,
					title: params.title,
					...(params.targetFolder && { targetFolder: params.targetFolder }),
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
			onSuccess?.(response);
		},
	});

	return {
		isPending,
		updateImage,
	};
};

export default useUpdateImage;
