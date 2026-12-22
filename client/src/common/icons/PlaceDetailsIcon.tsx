import { Landmark } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const PlaceDetailsIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<Landmark
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Place details"}
		focusable={isFocusable}
		role="img"
		size={16}
		strokeWidth={1.5}
	/>
);
