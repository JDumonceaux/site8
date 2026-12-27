import IconButton from "@common/button/icon-button/IconButton";
import Tooltip from "@common/tooltip/Tooltip";
import { AccessibleIcon } from "@radix-ui/react-accessible-icon";
import { Cross1Icon } from "@radix-ui/react-icons";
import type { IconProps } from "@radix-ui/react-icons/dist/types";
import type {
	HTMLAttributes,
	JSX,
	MouseEventHandler,
	ReactNode,
	Ref,
} from "react";

import styled from "styled-components";

type ClearAdornmentProperties = {
	/**
  Tooltip text for screen readers
  */
	readonly ariaLabel?: string;
	/**
  Custom icon element
  */
	readonly icon?: ReactNode;
	/**
  Props forwarded to the default icon
  */
	readonly iconProps?: IconProps;
	/**
  Tooltip content
  */
	readonly label?: string;
	/**
  Click handler
  */
	readonly onClick: MouseEventHandler<HTMLButtonElement>;
	/**
  Ref to the button element
  */
	readonly ref?: Ref<HTMLButtonElement>;
} & Omit<HTMLAttributes<HTMLButtonElement>, "onClick">;

const ClearAdornment = ({
	ariaLabel = "clear contents",
	icon,
	iconProps,
	label = "Clear contents",
	onClick,
	ref,
	...rest
}: ClearAdornmentProperties): JSX.Element => (
	<Tooltip
		aria-label={ariaLabel}
		content={label}
		trigger={
			<TriggerButton
				aria-label={ariaLabel}
				onClick={onClick}
				ref={ref}
				{...rest}
			>
				<AccessibleIcon label={label}>
					{icon ?? <Cross1Icon {...iconProps} />}
				</AccessibleIcon>
			</TriggerButton>
		}
		triggerProps={{ tabIndex: 0 }}
	/>
);
export default ClearAdornment;

const TriggerButton = styled(IconButton)`
  width: 48px;
  height: 48px;

  &:focus-visible {
    outline-offset: -3px;
  }
`;
