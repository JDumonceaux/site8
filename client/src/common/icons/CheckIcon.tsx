import { Check } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const CheckIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Check
		aria-hidden={isAriaHidden}
		aria-label="Check"
		focusable={isFocusable}
		role="img"
		size={16}
	/>
);
