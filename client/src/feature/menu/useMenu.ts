import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { MenuItem } from "@site8/shared";
import type { Menu } from "../../types/menu";

// Create the base query hook using the factory
const useMenuQuery = createQueryHook<Menu>({
	endpoint: ServiceUrl.ENDPOINT_MENUS,
	queryKey: ["menu"],
});

type UseMenuReturn = {
	data?: Menu;
	error: unknown;
	/**
	The top-level item for the first segment of a path, such as "code-snippets"
	*/
	findMenuItem: (segment: string) => MenuItem | undefined;
	getRootMenuItems: () => MenuItem[];
	isError: boolean;
	isLoading: boolean;
};

const useMenu = (): UseMenuReturn => {
	// Not isError: a failed refresh keeps what is already loaded.
	const { data, error, isLoading, isLoadingError: isError } = useMenuQuery();

	const findMenuItem = (segment: string): MenuItem | undefined => {
		const url = `/${segment.toLowerCase()}`;
		return data?.items?.find((item) => item.url === url);
	};

	// Get root level menu items
	const getRootMenuItems = (): MenuItem[] => {
		return data?.items ?? [];
	};

	return {
		data,
		error,
		findMenuItem,
		getRootMenuItems,
		isError,
		isLoading,
	};
};

export default useMenu;
