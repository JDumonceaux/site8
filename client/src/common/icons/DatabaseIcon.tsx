import { Database } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const DatabaseIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<Database
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Database"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
