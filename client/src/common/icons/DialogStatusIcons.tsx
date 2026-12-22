import { CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { JSX } from "react";

export const DialogSuccessIcon = (): JSX.Element => (
	<CircleCheck aria-hidden={true} focusable={false} size={24} />
);

export const DialogInfoIcon = (): JSX.Element => (
	<Info aria-hidden={true} focusable={false} size={24} />
);

export const DialogWarningIcon = (): JSX.Element => (
	<TriangleAlert aria-hidden={true} focusable={false} size={24} />
);
