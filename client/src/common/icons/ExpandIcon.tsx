import { ChevronDown } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const ExpandIcon = ({
	isAriaHidden = true,
	isFocusable = false,
}: IconProperties) => (
	<ChevronDown
		aria-hidden={isAriaHidden}
		aria-label="Expand"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
