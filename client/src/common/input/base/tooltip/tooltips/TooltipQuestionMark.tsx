import Tooltip, { type TooltipProps } from "@common/tooltip/Tooltip";
import { QuestionMarkCircledIcon } from "@radix-ui/react-icons";
import type { JSX } from "react";

/**
Renders a question-mark icon trigger tooltip
*/
const TooltipQuestionMark = ({ ...rest }: TooltipProps): JSX.Element => {
	return <Tooltip trigger={<QuestionMarkCircledIcon />} {...rest} />;
};
export default TooltipQuestionMark;
