import { CalendarIcon } from "@common/icons";
import type { JSX } from "react";
import IconButton, { type IconButtonProps } from "../icon-button/IconButton";

type CalendarButtonProps = Omit<IconButtonProps, "aria-label" | "children">;

const CalendarButton = ({ ...rest }: CalendarButtonProps): JSX.Element => {
	return (
		<IconButton aria-label="Open date picker" {...rest}>
			<CalendarIcon isAriaHidden={true} isFocusable={false} />
		</IconButton>
	);
};

export default CalendarButton;
