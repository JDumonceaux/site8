import { Search } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const SearchIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Search
		aria-hidden={isAriaHidden}
		aria-label="Search"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
