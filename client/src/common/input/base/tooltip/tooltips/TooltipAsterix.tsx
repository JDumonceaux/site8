import Tooltip, { type TooltipProps } from "@common/tooltip/Tooltip";
import type { JSX } from "react";

/**
Renders an asterisk trigger tooltip for required fields
*/
const TooltipAsterix = ({ ...rest }: TooltipProps): JSX.Element => {
	return <Tooltip trigger="*" {...rest} />;
};
export default TooltipAsterix;
