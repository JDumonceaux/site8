import { BookOpen } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const SourceIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<BookOpen
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Source"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
