import { Funnel } from "lucide-react";
import type { JSX } from "react";
import type { IconProps as IconProperties } from "./types";

export const FilterIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties): JSX.Element => {
	return (
		<Funnel
			aria-hidden={isAriaHidden}
			aria-label="Filter"
			focusable={isFocusable}
			role="img"
			size={18}
		></Funnel>
	);
};
