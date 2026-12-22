import type { JSX } from "react";
import styled, { css } from "styled-components";
import Button, { type ButtonProps } from "./Button";

type PillButtonProps = Omit<ButtonProps, "$active" | "$selected"> & {
	readonly isPressed?: boolean;
};

const StyledPillButton = styled(Button)<{ readonly $isPressed: boolean }>`
  min-width: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--md-sys-color-on-surface-variant);
  padding: 0.25rem 0.625rem;
  @media (forced-colors: active) {
    color: ButtonText;
  }

  ${({ $isPressed }) =>
		$isPressed &&
		css`
      color: var(--md-sys-color-primary);
      box-shadow: inset 0 -2px 0 var(--md-sys-color-primary);
      @media (forced-colors: active) {
        background: Highlight;
        color: HighlightText;
      }
      filter: none;
    `}
`;

const PillButton = ({
	isPressed = false,
	size = "sm",
	type = "button",
	variant = "secondary",
	...rest
}: PillButtonProps): JSX.Element => {
	return (
		<StyledPillButton
			$isPressed={isPressed}
			aria-pressed={isPressed}
			size={size}
			type={type}
			variant={variant}
			{...rest}
		/>
	);
};

export default PillButton;
