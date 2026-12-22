import { Church } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const CemeteryIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<Church
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Cemetery"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
