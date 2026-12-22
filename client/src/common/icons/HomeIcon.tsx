import { House } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const HomeIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<House
		aria-hidden={isAriaHidden}
		aria-label="Home"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
