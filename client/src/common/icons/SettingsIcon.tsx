import { Settings } from "lucide-react";
import type { JSX } from "react";
import type { IconProps } from "./types";

export const SettingsIcon = ({
	isAriaHidden = false,
	isFocusable = false,
}: IconProps): JSX.Element => (
	<Settings
		aria-hidden={isAriaHidden}
		aria-label={isAriaHidden ? undefined : "Settings"}
		focusable={isFocusable}
		role="img"
		size={24}
		strokeWidth={1.5}
	/>
);
