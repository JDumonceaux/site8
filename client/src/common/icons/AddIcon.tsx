import { Plus } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const AddIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Plus
		aria-hidden={isAriaHidden}
		aria-label="Add"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
