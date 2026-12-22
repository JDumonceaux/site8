import { X } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const CloseIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<X
		aria-hidden={isAriaHidden}
		aria-label="Close"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
