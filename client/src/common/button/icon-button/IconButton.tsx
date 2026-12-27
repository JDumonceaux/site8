import type { ButtonHTMLAttributes, JSX, ReactNode, Ref } from "react";
import styled, { css } from "styled-components";
import type { Shape, Size } from "../buttonVariants";

type IconButtonVariant = "filled" | "outlined" | "standard" | "tonal";
type IconButtonWidth = "default" | "narrow" | "wide";

export type IconButtonProps = {
	"aria-label": string;
	children: ReactNode;
	color?: string;
	isActive?: boolean;
	ref?: Ref<HTMLButtonElement>;
	shape?: Shape;
	showActiveDot?: boolean;
	size?: Size;
	variant?: IconButtonVariant;
	width?: IconButtonWidth;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "type">;

const sizes: Record<
	Size,
	{
		readonly height: number;
		readonly icon: number;
		readonly outline: number;
		readonly pressedRadius: string;
		readonly squareRadius: string;
		readonly widths: Record<IconButtonWidth, number>;
	}
> = {
	lg: {
		height: 96,
		icon: 32,
		outline: 2,
		pressedRadius: "var(--md-sys-shape-corner-large)",
		squareRadius: "var(--md-sys-shape-corner-extra-large)",
		widths: { default: 96, narrow: 64, wide: 128 },
	},
	md: {
		height: 56,
		icon: 24,
		outline: 1,
		pressedRadius: "var(--md-sys-shape-corner-medium)",
		squareRadius: "var(--md-sys-shape-corner-large)",
		widths: { default: 56, narrow: 48, wide: 72 },
	},
	sm: {
		height: 40,
		icon: 24,
		outline: 1,
		pressedRadius: "var(--md-sys-shape-corner-small)",
		squareRadius: "var(--md-sys-shape-corner-medium)",
		widths: { default: 40, narrow: 32, wide: 52 },
	},
	xl: {
		height: 136,
		icon: 40,
		outline: 3,
		pressedRadius: "var(--md-sys-shape-corner-large)",
		squareRadius: "var(--md-sys-shape-corner-extra-large)",
		widths: { default: 136, narrow: 104, wide: 184 },
	},
	xs: {
		height: 32,
		icon: 20,
		outline: 1,
		pressedRadius: "var(--md-sys-shape-corner-small)",
		squareRadius: "var(--md-sys-shape-corner-medium)",
		widths: { default: 32, narrow: 28, wide: 40 },
	},
};

const variantStyles = {
	filled: css<StyledIconButtonProps>`
		background: ${({ $selected, $toggle }) => ($toggle && !$selected ? "var(--md-sys-color-surface-container)" : "var(--md-sys-color-primary)")};
		color: ${({ $selected, $toggle }) => ($toggle && !$selected ? "var(--md-sys-color-on-surface-variant)" : "var(--md-sys-color-on-primary)")};
	`,
	outlined: css<StyledIconButtonProps>`
		background: ${({ $selected }) => ($selected ? "var(--md-sys-color-inverse-surface)" : "transparent")};
		border-color: ${({ $selected }) => ($selected ? "transparent" : "var(--md-sys-color-outline-variant)")};
		color: ${({ $selected }) => ($selected ? "var(--md-sys-color-inverse-on-surface)" : "var(--md-sys-color-on-surface-variant)")};
	`,
	standard: css<StyledIconButtonProps>`
		background: transparent;
		color: ${({ $color, $isActive, $selected }) =>
			$color ??
			(
				$isActive || $selected
					? "var(--md-sys-color-primary)"
					: "var(--md-sys-color-on-surface-variant)"
			)};
	`,
	tonal: css<StyledIconButtonProps>`
		background: ${({ $selected }) => ($selected ? "var(--md-sys-color-secondary)" : "var(--md-sys-color-secondary-container)")};
		color: ${({ $selected }) => ($selected ? "var(--md-sys-color-on-secondary)" : "var(--md-sys-color-on-secondary-container)")};
	`,
};

type StyledIconButtonProps = {
	readonly $color?: string;
	readonly $isActive?: boolean;
	readonly $selected: boolean;
	readonly $shape: Shape;
	readonly $size: Size;
	readonly $toggle: boolean;
	readonly $variant: IconButtonVariant;
	readonly $width: IconButtonWidth;
};

const StyledButton = styled.button<StyledIconButtonProps>`
	position: relative;
	isolation: isolate;
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	width: ${({ $size, $width }) => sizes[$size].widths[$width]}px;
	height: ${({ $size }) => sizes[$size].height}px;
	padding: 0;
	border: ${({ $size }) => sizes[$size].outline}px solid transparent;
	border-radius: ${({ $selected, $shape, $size }) =>
		($shape === "square") === $selected
			? "var(--md-sys-shape-corner-full)"
			: sizes[$size].squareRadius};
	cursor: pointer;
	transition: background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		border-radius var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	${({ $variant }) => variantStyles[$variant]}

	&::before {
		position: absolute;
		inset-block: min(0px, calc(50% - 24px));
		inset-inline: min(0px, calc(50% - 24px));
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
	&:active:not(:disabled) { border-radius: ${({ $size }) => sizes[$size].pressedRadius}; }
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
	&:disabled {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		background: ${({ $variant }) => ($variant === "filled" || $variant === "tonal" ? "color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)" : "transparent")};
		border-color: ${({ $variant }) => ($variant === "outlined" ? "color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)" : "transparent")};
		cursor: not-allowed;
	}
	&:disabled::before { pointer-events: none; }
	svg { width: ${({ $size }) => sizes[$size].icon}px; height: ${({ $size }) => sizes[$size].icon}px; flex-shrink: 0; }
	@media (prefers-reduced-motion: reduce) { &, &::after { transition: none; } }
	@media (forced-colors: active) {
		forced-color-adjust: none;
		color: ButtonText;
		background: ButtonFace;
		border-color: ButtonText;
		&::after { display: none; }
		&:focus-visible { outline-color: Highlight; }
		${({ $selected }) =>
			$selected &&
			css`
			color: HighlightText;
			background: Highlight;
			border-color: Highlight;
		`}
		&:disabled { color: GrayText; background: ButtonFace; border-color: GrayText; }
	}
`;

const ActiveDot = styled.span`
	position: absolute;
	inset-block-start: 2px;
	inset-inline-end: 2px;
	width: 6px;
	height: 6px;
	border-radius: 50%;
	background: var(--md-sys-color-primary);
`;

const IconButton = ({
	"aria-label": ariaLabel,
	children,
	color,
	isActive,
	shape = "round",
	showActiveDot = false,
	size = "sm",
	variant = "standard",
	width = "default",
	...rest
}: IconButtonProps): JSX.Element => {
	const pressed = rest["aria-pressed"];
	return (
		<StyledButton
			{...rest}
			$color={color}
			$isActive={isActive}
			$selected={pressed === true || pressed === "true"}
			$shape={shape}
			$size={size}
			$toggle={pressed !== undefined}
			$variant={variant}
			$width={width}
			aria-label={ariaLabel}
			type="button"
		>
			{children}
			{showActiveDot ? <ActiveDot aria-hidden="true" /> : null}
		</StyledButton>
	);
};

export default IconButton;
