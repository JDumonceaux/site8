import type { ReactNode } from "react";

/**
Links the trigger to its menu for assistive technology.
*/
export type MenuTriggerProps = {
	readonly "aria-controls": string | undefined;
	readonly "aria-expanded": boolean;
	readonly "aria-haspopup": "menu";
};

/**
Renders the element that opens a menu. Spread the props onto it.
*/
export type RenderMenuTrigger = (triggerProps: MenuTriggerProps) => ReactNode;
