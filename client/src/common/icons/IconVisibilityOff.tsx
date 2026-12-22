import { EyeOff } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const IconVisibilityOff = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<EyeOff
		aria-hidden={isAriaHidden}
		aria-label="Visibility off"
		focusable={isFocusable}
		role="img"
		size={24}
	/>
);
