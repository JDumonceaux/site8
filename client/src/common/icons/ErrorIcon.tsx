import { CircleAlert } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const ErrorIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<CircleAlert
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Error"}
		focusable={isFocusable}
		role="img"
		size={24}
	/>
);
