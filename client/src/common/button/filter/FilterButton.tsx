import { FilterIcon } from "@common/icons";
import type { JSX } from "react";
import IconButton, { type IconButtonProps } from "../icon-button/IconButton";

export type FilterButtonProps = Omit<
	IconButtonProps,
	"aria-label" | "children"
> & {
	/**
	Override the default toggle wording, e.g. "Filters" when the button opens a filter sheet.
	*/
	readonly "aria-label"?: string;
};

const FilterButton = ({
	"aria-label": ariaLabel,
	isActive,
	...rest
}: FilterButtonProps): JSX.Element => {
	return (
		<IconButton
			aria-label={ariaLabel ?? (isActive ? "Remove filters" : "Apply filters")}
			isActive={isActive}
			showActiveDot={isActive}
			{...rest}
		>
			<FilterIcon isAriaHidden={true} isFocusable={false} />
		</IconButton>
	);
};

export default FilterButton;
