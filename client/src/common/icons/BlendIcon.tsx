import { Blend } from "lucide-react";
import type { CSSProperties } from "react";

import type { IconProps as IconProperties } from "./types";

const ICON_STYLE: CSSProperties = {
	display: "inline-block",
	flexShrink: 0,
	verticalAlign: "middle",
};

type BlendIconProperties = IconProperties & {
	readonly label?: string;
};

export const BlendIcon = ({
	isAriaHidden = false,
	isFocusable = true,
	label = "Blend",
}: BlendIconProperties) => (
	<Blend
		aria-hidden={isAriaHidden}
		aria-label={label}
		focusable={isFocusable}
		role="img"
		size={20}
		strokeWidth={2}
		style={ICON_STYLE}
	/>
);
