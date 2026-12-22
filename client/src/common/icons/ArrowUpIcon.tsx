import { ArrowUp } from "lucide-react";
import type { JSX } from "react";
import type { IconProps as IconProperties } from "./types";

export const ArrowUpIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties): JSX.Element => (
	<ArrowUp
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Arrow up"}
		focusable={isFocusable}
		size={16}
		strokeWidth={2}
	/>
);
