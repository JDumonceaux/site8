import { Star } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

type FavoriteIconProperties = IconProperties & {
	readonly isFilled?: boolean;
};

export const FavoriteIcon = ({
	isAriaHidden = false,
	isFilled = false,
	isFocusable = true,
}: FavoriteIconProperties) => (
	<Star
		aria-hidden={isAriaHidden}
		aria-label="Favorite"
		fill={isFilled ? "currentColor" : "none"}
		focusable={isFocusable}
		role="img"
		size={20}
		stroke="currentColor"
		strokeWidth={2}
		style={isFilled ? { color: "var(--md-sys-color-primary)" } : undefined}
	/>
);
