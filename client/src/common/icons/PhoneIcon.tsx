import { Phone } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const PhoneIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<Phone
		aria-hidden={isAriaHidden}
		aria-label="Phone"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
