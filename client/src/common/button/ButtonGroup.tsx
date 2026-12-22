import type { ComponentPropsWithoutRef, JSX } from "react";
import styled from "styled-components";
import type { Shape, Size } from "./buttonVariants";

type ButtonGroupProps = ComponentPropsWithoutRef<"div"> & {
	readonly "aria-label": string;
	readonly shape?: Shape;
	readonly size?: Size;
	readonly variant?: "connected" | "standard";
};

const ButtonGroup = ({
	children,
	shape = "round",
	size = "sm",
	variant = "standard",
	...rest
}: ButtonGroupProps): JSX.Element => (
	<Root
		{...rest}
		$connected={variant === "connected"}
		$shape={shape}
		$size={size}
		role="group"
	>
		{children}
	</Root>
);

export default ButtonGroup;

const groupTokens: Record<
	Size,
	{ readonly corner: number; readonly gap: number }
> = {
	lg: { corner: 16, gap: 8 },
	md: { corner: 8, gap: 8 },
	sm: { corner: 8, gap: 12 },
	xl: { corner: 20, gap: 8 },
	xs: { corner: 4, gap: 18 },
};

const Root = styled.div<{ $connected: boolean; $shape: Shape; $size: Size }>`
	display: inline-flex;
	align-items: center;
	gap: ${({ $connected, $size }) => ($connected ? 2 : groupTokens[$size].gap)}px;

	> button:not(:first-child)::before { inset-inline-start: 0; }
	> button:not(:last-child)::before { inset-inline-end: 0; }

	${({ $connected, $shape, $size }) =>
		$connected &&
		`
		> button { border-radius: ${groupTokens[$size].corner}px; }
		> button:first-child {
			border-start-start-radius: ${$shape === "round" ? "9999px" : `${groupTokens[$size].corner}px`};
			border-end-start-radius: ${$shape === "round" ? "9999px" : `${groupTokens[$size].corner}px`};
		}
		> button:last-child {
			border-start-end-radius: ${$shape === "round" ? "9999px" : `${groupTokens[$size].corner}px`};
			border-end-end-radius: ${$shape === "round" ? "9999px" : `${groupTokens[$size].corner}px`};
		}
		> button[aria-pressed="true"] { border-radius: 9999px; }
	`}
`;
