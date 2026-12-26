import { apiClient, describeRequestError } from "@lib/api";
import { ServiceUrl } from "@lib/utils/constants";
import { useMutation } from "@tanstack/react-query";

type IdentifyImageParams = {
	readonly src: string;
};

type IdentifyImageResponse = {
	readonly description?: string;
	readonly ok: boolean;
	readonly result: string;
	readonly status: "returned";
	readonly title?: string;
};

type UseIdentifyImageResult = {
	readonly identifyImage: (
		params: IdentifyImageParams,
	) => Promise<IdentifyImageResponse>;
	readonly isPending: boolean;
};

const useIdentifyImage = (): UseIdentifyImageResult => {
	const identifyEndpoint = ServiceUrl.ENDPOINT_IMAGE_IDENTIFY;

	const { isPending, mutateAsync } = useMutation({
		mutationFn: async (
			params: IdentifyImageParams,
		): Promise<IdentifyImageResponse> => {
			if (typeof identifyEndpoint !== "string") {
				throw new TypeError("Invalid identify endpoint configuration");
			}

			return apiClient.post<IdentifyImageResponse>(
				identifyEndpoint,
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
		params: IdentifyImageParams,
	): Promise<IdentifyImageResponse> => {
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
