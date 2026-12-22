import { Globe } from "lucide-react";

import type { IconProps as IconProperties } from "./types";

export const GlobeIcon = ({ isAriaHidden = false }: IconProperties) => (
	<Globe
		aria-hidden={isAriaHidden}
		aria-label="Globe"
		role="img"
		size={16}
		strokeWidth={1.5}
	/>
);
