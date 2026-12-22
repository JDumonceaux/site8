import { ChevronDown } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const SelectIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<ChevronDown
		aria-hidden={isAriaHidden}
		aria-label="Select"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
