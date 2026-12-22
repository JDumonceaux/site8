import { MapPin } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const LocationIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<MapPin
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Location"}
		focusable={isFocusable}
		role="img"
		size={16}
		strokeWidth={1.5}
	/>
);
