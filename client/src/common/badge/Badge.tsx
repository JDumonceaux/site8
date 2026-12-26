import type { ComponentPropsWithoutRef, JSX } from "react";

import styled from "styled-components";

type BadgeProps = Omit<ComponentPropsWithoutRef<"span">, "children" | "color"> &
	(
		| {
				readonly children: number | string;
				readonly color?: never;
				readonly size?: never;
				readonly variant: "large";
		  }
		| {
				readonly children?: never;
				readonly color?: never;
				readonly size?: never;
				readonly variant?: "small";
		  }
		| {
				readonly children?: never;
				readonly color?: string;
				readonly size?: number;
				readonly variant: "swatch";
		  }
	);

const getDisplayLabel = (label: string, value: number | string): string => {
	if (typeof value === "number" && value > 999) return "999+";
	const characters = Array.from(label);
	return characters.length > 4 ? `${characters.slice(0, 3).join("")}…` : label;
};

const Badge = ({
	"aria-label": ariaLabel,
	children,
	color,
	size = 10,
	variant = "small",
	...rest
}: BadgeProps): JSX.Element => {
	if (variant === "swatch") {
		return (
			// eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- a CSS color swatch, not an image file
			<Swatch
				$color={color}
				$size={size}
				aria-label={ariaLabel}
				role="img"
				{...rest}
			/>
		);
	}

	const label = variant === "large" ? String(children) : "New notification";

	return (
		// eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- holds live text; the role lets aria-label replace it
		<NotificationBadge
			$large={variant === "large"}
			aria-label={ariaLabel ?? (rest["aria-labelledby"] ? undefined : label)}
			role="img"
			{...rest}
		>
			{variant === "large" ? getDisplayLabel(label, children ?? "") : null}
		</NotificationBadge>
	);
};

export default Badge;

const NotificationBadge = styled.span<{ $large: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-width: ${({ $large }) => ($large ? "16px" : "6px")};
  height: ${({ $large }) => ($large ? "16px" : "6px")};
  padding-inline: ${({ $large }) => ($large ? "4px" : "0")};
  flex-shrink: 0;
  border-radius: var(--md-sys-shape-corner-full);
  background-color: var(--md-sys-color-error);
  color: var(--md-sys-color-on-error);
  font-size: var(--md-sys-typescale-label-small-size);
  font-weight: var(--md-sys-typescale-label-small-weight);
  line-height: var(--md-sys-typescale-label-small-line-height);
  letter-spacing: var(--md-sys-typescale-label-small-tracking);
  white-space: nowrap;
`;

const Swatch = styled.span<{ $color?: string; $size: number }>`
  display: inline-block;
  width: ${({ $size }) => `${$size}px`};
  height: ${({ $size }) => `${$size}px`};
  flex-shrink: 0;
  border: ${({ $color }) =>
		$color ? "1px solid var(--md-sys-color-outline-variant)" : "none"};
  border-radius: var(--md-sys-shape-corner-full);
  forced-color-adjust: none;
  background-color: ${({ $color = "transparent" }) => $color};
  print-color-adjust: exact;
`;
