import type { ButtonHTMLAttributes, JSX, ReactNode, Ref } from "react";
import styled from "styled-components";

type FabSize = "compact" | "large" | "medium" | "small";
type FabColor =
	| "primary"
	| "primary-container"
	| "secondary"
	| "secondary-container"
	| "surface"
	| "tertiary"
	| "tertiary-container";

type FloatingActionButtonProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"children" | "color" | "type"
> & {
	readonly children: ReactNode;
	readonly color?: FabColor;
	readonly ref?: Ref<HTMLButtonElement>;
	readonly shape?: "round" | "square";
} & (
		| {
				readonly "aria-label": string;
				readonly extended?: false;
				readonly size?: FabSize;
		  }
		| { readonly extended: true; readonly size?: Exclude<FabSize, "compact"> }
	);

/**
The color token for the icon and label on a FAB of this color.
*/
const contentColorToken = (color: FabColor): string =>
	color === "surface" ? "primary" : `on-${color}`;

const sizeTokens: Record<
	FabSize,
	{
		fontSize: number;
		fontWeight: number;
		gap: number;
		height: number;
		icon: number;
		lineHeight: number;
		padding: number;
		radius: number;
	}
> = {
	compact: {
		fontSize: 14,
		fontWeight: 500,
		gap: 8,
		height: 40,
		icon: 24,
		lineHeight: 20,
		padding: 16,
		radius: 12,
	},
	large: {
		fontSize: 24,
		fontWeight: 400,
		gap: 16,
		height: 96,
		icon: 36,
		lineHeight: 32,
		padding: 28,
		radius: 28,
	},
	medium: {
		fontSize: 16,
		fontWeight: 500,
		gap: 12,
		height: 80,
		icon: 28,
		lineHeight: 24,
		padding: 26,
		radius: 20,
	},
	small: {
		fontSize: 14,
		fontWeight: 500,
		gap: 8,
		height: 56,
		icon: 24,
		lineHeight: 20,
		padding: 16,
		radius: 16,
	},
};

const FloatingActionButton = ({
	children,
	color = "primary-container",
	extended = false,
	shape = "square",
	size = "small",
	...rest
}: FloatingActionButtonProps): JSX.Element => (
	<Root
		{...rest}
		$color={color}
		$extended={extended}
		$shape={shape}
		$size={size}
		type="button"
	>
		{children}
	</Root>
);

export default FloatingActionButton;

const Root = styled.button<{
	readonly $color: FabColor;
	readonly $extended: boolean;
	readonly $shape: "round" | "square";
	readonly $size: FabSize;
}>`
	position: relative;
	isolation: isolate;
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	min-width: ${({ $extended, $size }) => ($extended ? 80 : sizeTokens[$size].height)}px;
	min-height: ${({ $size }) => sizeTokens[$size].height}px;
	padding-inline: ${({ $extended, $size }) => ($extended ? sizeTokens[$size].padding : 0)}px;
	gap: ${({ $size }) => sizeTokens[$size].gap}px;
	border: 0;
	border-radius: ${({ $shape, $size }) => ($shape === "round" ? "9999px" : `${sizeTokens[$size].radius}px`)};
	background: ${({ $color }) => `var(--md-sys-color-${$color === "surface" ? "surface-container-high" : $color})`};
	color: ${({ $color }) => `var(--md-sys-color-${contentColorToken($color)})`};
	box-shadow: var(--md-sys-elevation-level-3);
	font-family: inherit;
	font-size: ${({ $extended, $size }) => ($extended ? sizeTokens[$size].fontSize : 14)}px;
	font-weight: ${({ $extended, $size }) => ($extended ? sizeTokens[$size].fontWeight : 500)};
	line-height: ${({ $extended, $size }) => ($extended ? sizeTokens[$size].lineHeight : 20)}px;
	letter-spacing: 0.1px;
	cursor: pointer;
	transition: box-shadow var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		border-radius var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	&::before {
		position: absolute;
		inset: min(0px, calc(50% - 24px));
		content: "";
	}
	&::after {
		position: absolute;
		z-index: -1;
		inset: 0;
		border-radius: inherit;
		background: currentColor;
		content: "";
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
	&:hover:not(:disabled)::after { opacity: 0.08; }
	&:focus-visible:not(:disabled)::after, &:active:not(:disabled)::after { opacity: 0.1; }
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
	&:disabled {
		background: color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent);
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		box-shadow: none;
		cursor: not-allowed;
	}
	&:disabled::before { pointer-events: none; }
	svg { width: ${({ $size }) => sizeTokens[$size].icon}px; height: ${({ $size }) => sizeTokens[$size].icon}px; flex-shrink: 0; }
	@media (prefers-reduced-motion: reduce) { &, &::after { transition: none; } }
	@media (forced-colors: active) {
		forced-color-adjust: none;
		color: ButtonText;
		background: ButtonFace;
		border: 1px solid ButtonText;
		box-shadow: none;
		&:focus-visible { outline-color: Highlight; }
		&:disabled { color: GrayText; border-color: GrayText; }
	}
`;
