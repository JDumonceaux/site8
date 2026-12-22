import { Calendar } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const CalendarIcon = ({ isAriaHidden = false }: IconProperties) => (
	<Calendar
		aria-hidden={isAriaHidden}
		aria-label="Calendar"
		role="img"
		size={16}
		strokeWidth={1.5}
	/>
);
