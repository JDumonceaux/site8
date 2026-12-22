import CommonTooltip, {
	type TooltipProps as CommonTooltipProps,
} from "@common/tooltip/Tooltip";
import type { JSX } from "react";
import TooltipAsterix from "./tooltips/TooltipAsterix";
import TooltipQuestionMark from "./tooltips/TooltipQuestionMark";

const Tooltip = ({ ...rest }: CommonTooltipProps): JSX.Element => {
	return <CommonTooltip {...rest} />;
};

Tooltip.Asterix = TooltipAsterix;
Tooltip.QuestionMark = TooltipQuestionMark;

export default Tooltip;
