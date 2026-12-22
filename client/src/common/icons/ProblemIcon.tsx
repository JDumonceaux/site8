import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const ProblemIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<TriangleAlert
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Problem"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
