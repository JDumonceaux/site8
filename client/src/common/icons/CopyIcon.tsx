import { Copy } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const CopyIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Copy
		aria-hidden={isAriaHidden}
		aria-label="Copy"
		focusable={isFocusable}
		role="img"
		size={22}
		stroke="currentColor"
	/>
);
