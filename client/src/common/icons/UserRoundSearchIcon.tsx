import { UserRoundSearch } from "lucide-react";
import type { CSSProperties } from "react";

import type { IconProps as IconProperties } from "./types";

const ICON_STYLE: CSSProperties = {
	display: "inline-block",
	flexShrink: 0,
	verticalAlign: "middle",
};

export const UserRoundSearchIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<UserRoundSearch
		aria-hidden={isAriaHidden}
		aria-label="User search"
		focusable={isFocusable}
		role="img"
		size={20}
		strokeWidth={2}
		style={ICON_STYLE}
	/>
);
