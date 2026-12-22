import { ChevronLeft } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const ChevronLeftIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<ChevronLeft
		aria-hidden={isAriaHidden}
		aria-label="Chevron left"
		focusable={isFocusable}
		role="img"
		size={20}
		strokeWidth={2}
	/>
);
