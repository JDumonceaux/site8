import { SquarePen } from "lucide-react";
import type { CSSProperties } from "react";

import type { IconProps as IconProperties } from "./types";

const ICON_STYLE: CSSProperties = {
	display: "inline-block",
	flexShrink: 0,
	verticalAlign: "middle",
};

export const EditIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<SquarePen
		aria-hidden={isAriaHidden}
		aria-label="Edit"
		focusable={isFocusable}
		role="img"
		size={22}
		strokeWidth={2}
		style={ICON_STYLE}
	/>
);
