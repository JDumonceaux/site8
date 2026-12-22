import { ArrowDown } from "lucide-react";
import type { JSX } from "react";
import type { IconProps as IconProperties } from "./types";

export const ArrowDownIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties): JSX.Element => (
	<ArrowDown
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Arrow down"}
		focusable={isFocusable}
		size={16}
		strokeWidth={2}
	/>
);
