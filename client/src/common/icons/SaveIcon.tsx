import { Save } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const SaveIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Save
		aria-hidden={isAriaHidden}
		aria-label="Save"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
