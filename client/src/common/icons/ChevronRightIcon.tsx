import { ChevronRight } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const ChevronRightIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<ChevronRight
		aria-hidden={isAriaHidden}
		aria-label="Chevron right"
		focusable={isFocusable}
		role="img"
		size={20}
		strokeWidth={2}
	/>
);
