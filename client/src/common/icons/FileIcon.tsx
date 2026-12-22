import { FileText } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const FileIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<FileText
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "File"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
