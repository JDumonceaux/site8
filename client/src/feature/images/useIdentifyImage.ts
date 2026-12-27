import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import type { ImageIdentifyInput, ImageIdentifyResponse } from "@site8/shared";
import { useMutation } from "@tanstack/react-query";

type UseIdentifyImageResult = {
	readonly identifyImage: (
		params: ImageIdentifyInput,
	) => Promise<ImageIdentifyResponse>;
	readonly isPending: boolean;
};

const useIdentifyImage = (): UseIdentifyImageResult => {
	const { isPending, mutateAsync } = useMutation({
		mutationFn: async (
			params: ImageIdentifyInput,
		): Promise<ImageIdentifyResponse> => {
			return apiClient.post<ImageIdentifyResponse>(
				ServiceUrl.ENDPOINT_IMAGE_IDENTIFY,
				{
					src: params.src,
				},
				{
					retries: 0,
					timeoutMs: 60_000,
				},
			);
		},
	});

	const identifyImage = async (
		params: ImageIdentifyInput,
	): Promise<ImageIdentifyResponse> => {
		try {
			return await mutateAsync(params);
		} catch (error) {
			throw new Error(describeRequestError(error), { cause: error });
		}
	};

	return {
		identifyImage,
		isPending,
	};
};

export default useIdentifyImage;
