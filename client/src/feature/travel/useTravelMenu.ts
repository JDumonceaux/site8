import { createQueryHook } from "@hooks/createQueryHook";
import { ServiceUrl } from "@lib/utils/constants";
import type { MenuItem } from "@site8/shared";
import type { Menu } from "@types";
import { useMemo } from "react";

// Create the travel menu query hook using the factory
const useTravelMenuQuery = createQueryHook<Menu>({
	endpoint: `${ServiceUrl.ENDPOINT_TRAVEL}/menu`,
	queryKey: ["travel-menu"],
});

type UseTravelMenuReturn = {
	data?: Menu;
	error: unknown;
	isError: boolean;
	isLoading: boolean;
	rootMenuItems: MenuItem[];
};

const useTravelMenu = (): UseTravelMenuReturn => {
	// Not isError: a failed refresh keeps what is already loaded.
	const {
		data,
		error,
		isLoading,
		isLoadingError: isError,
	} = useTravelMenuQuery();

	// Get root level menu items (countries) - memoized to prevent re-renders
	const rootMenuItems = useMemo(() => data?.items ?? [], [data?.items]);

	return {
		data,
		error,
		isError,
		isLoading,
		rootMenuItems,
	};
};

export default useTravelMenu;
