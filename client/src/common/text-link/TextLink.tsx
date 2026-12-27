import type { JSX, MouseEventHandler } from "react";
import { Link } from "react-router-dom";

import styled from "styled-components";

type FontSize = "lg" | "md" | "sm";

const FONT_SIZES: Record<FontSize, string> = {
	lg: "var(--md-sys-typescale-body-large-size)",
	md: "var(--md-sys-typescale-body-medium-size)",
	sm: "var(--md-sys-typescale-body-small-size)",
};

type TextLinkProps = {
	readonly className?: string;
	readonly href?: string;
	readonly icon?: string;
	readonly isDisabled?: boolean;
	readonly onClick?: MouseEventHandler;
	readonly size?: FontSize;
	readonly target?: string;
	readonly text: string;
	readonly to?: string;
	readonly tooltip?: string;
};

const TextLink = ({
	className,
	href,
	icon,
	isDisabled = false,
	onClick,
	size,
	target,
	text,
	to,
	tooltip,
}: TextLinkProps): JSX.Element => {
	let as: React.ElementType = "a";
	const extraProperties: Record<string, boolean | string> = {};

	if (isDisabled && (to || href)) {
		// An anchor without an href cannot navigate or take focus
		extraProperties.role = "link";
		extraProperties["aria-disabled"] = true;
	} else if (to) {
		as = Link;
		extraProperties.to = to;
	} else if (href) {
		extraProperties.href = href;
		if (target) {
			extraProperties.target = target;
			if (target === "_blank") {
				extraProperties.rel = "noopener noreferrer";
			}
		}
	} else {
		as = "button";
		extraProperties.type = "button";
		extraProperties.disabled = isDisabled;
	}

	return (
		<Anchor
			$isDisabled={isDisabled}
			$size={size}
			as={as}
			className={className}
			onClick={isDisabled ? undefined : onClick}
			title={tooltip}
			{...extraProperties}
		>
			{icon ? <i className={icon} /> : null}
			{text}
		</Anchor>
	);
};

export default TextLink;

const Anchor = styled.a<{ $isDisabled: boolean; $size?: FontSize }>`
  display: inline-flex;
  align-items: center;
  color: ${({ $isDisabled }) =>
		$isDisabled
			? "var(--md-sys-color-on-surface-variant)"
			: "var(--md-sys-color-primary)"};
  font-size: ${({ $size }) => ($size ? FONT_SIZES[$size] : "inherit")};
  cursor: ${({ $isDisabled }) => ($isDisabled ? "not-allowed" : "pointer")};
  text-decoration: none;
  position: relative;

  &:where(button) {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-weight: inherit;
    line-height: inherit;
    letter-spacing: inherit;
  }

  > i {
    margin-right: 8px;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 100%;
    height: 1px;
    background: currentColor;
    transform: scaleX(0);
    transform-origin: center;
    transition: transform var(--md-sys-motion-duration-medium-2) var(--md-sys-motion-easing-standard);
    @media (prefers-reduced-motion: reduce) { transition: none; }
  }

  ${({ $isDisabled }) =>
		!$isDisabled &&
		`
    &:hover {
      text-decoration: none;
    }
    &:hover::after {
      transform: scaleX(1);
    }
  `}
`;
