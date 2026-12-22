import { StickyNote } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const NoteIcon = ({
	isAriaHidden = false,
	isFocusable = true,
}: IconProperties) => (
	<StickyNote
		aria-hidden={isAriaHidden}
		aria-label="Note"
		focusable={isFocusable}
		role="img"
		size={22}
	/>
);
