import type { MenuEntry } from "@common/menus/Menu";
import type { ReactNode } from "react";

export type ButtonMenuOption = {
	readonly disabled?: boolean;
	readonly icon?: ReactNode;
	readonly label: string;
	readonly onSelect: () => void;
	readonly value: string;
};

export const toMenuEntries = (
	items: readonly ButtonMenuOption[],
): readonly MenuEntry[] =>
	items.map((item) => ({
		disabled: item.disabled,
		id: item.value,
		kind: "action",
		label: item.label,
		leading: item.icon,
		onSelect: item.onSelect,
	}));
