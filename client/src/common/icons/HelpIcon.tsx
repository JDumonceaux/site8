import { CircleHelp } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const HelpIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<CircleHelp
		aria-hidden={isAriaHidden}
		aria-label="Help"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
