import { EllipsisVertical } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const MoreVertIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<EllipsisVertical
		aria-hidden={isAriaHidden}
		aria-label="More Vert"
		focusable={isFocusable}
		role="img"
		size={24}
		stroke="currentColor"
		strokeWidth={2}
	/>
);
