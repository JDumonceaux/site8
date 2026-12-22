import { Trash2 } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const TrashIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Trash2
		aria-hidden={isAriaHidden}
		aria-label="Trash"
		focusable={isFocusable}
		role="img"
		size={18}
		strokeWidth={2}
	/>
);
