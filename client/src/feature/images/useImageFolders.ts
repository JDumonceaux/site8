import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { Collection } from "@site8/shared";

type UseImageFoldersResult = {
	readonly data: Collection<string> | undefined;
	readonly error: unknown;
	readonly isError: boolean;
	readonly isLoading: boolean;
};

const useImageFoldersQuery = createQueryHook<Collection<string>>({
	endpoint: ServiceUrl.ENDPOINT_IMAGES_FOLDERS,
	queryKey: ["images", "folders"],
});

const useImageFolders = (): UseImageFoldersResult => {
	const query = useImageFoldersQuery();

	return {
		data: query.data,
		error: query.error,
		// Not isError: a failed refresh keeps what is already loaded.
		isError: query.isLoadingError,
		isLoading: query.isLoading,
	};
};

export default useImageFolders;
