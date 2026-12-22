import { Eye } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const IconVisibility = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Eye
		aria-hidden={isAriaHidden}
		aria-label="Visibility"
		focusable={isFocusable}
		role="img"
		size={24}
	/>
);
