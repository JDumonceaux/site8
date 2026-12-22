import type { SortDirection } from "@types";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { CSSProperties, JSX } from "react";

const ICON_STYLE: CSSProperties = {
	display: "inline-block",
	verticalAlign: "middle",
};

type SortArrowIconProperties = {
	readonly direction: SortDirection;
};

export const SortArrowIcon = ({
	direction,
}: SortArrowIconProperties): JSX.Element => {
	const Icon = direction === "asc" ? ChevronUp : ChevronDown;

	return (
		<Icon aria-hidden={true} size={16} strokeWidth={2} style={ICON_STYLE} />
	);
};
