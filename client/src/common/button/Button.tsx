import type { ButtonHTMLAttributes, JSX } from "react";
import styled, { css, type RuleSet } from "styled-components";
import type { MaterialVariant, Shape, Size, Variant } from "./buttonVariants";

export type ButtonProps = Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	"type"
> & {
	$active?: boolean;
	$selected?: boolean;
	isFullWidth?: boolean;
	shape?: Shape;
	size?: Size;
	type?: "button" | "reset" | "submit";
	variant?: Variant;
};

type StyledButtonProperties = {
	$fullWidth: boolean;
	$selected: boolean;
	$shape: Shape;
	$size: Size;
	$toggle: boolean;
	$variant: MaterialVariant;
};

const variantNames: Record<Variant, MaterialVariant> = {
	discreet: "text",
	elevated: "elevated",
	filled: "filled",
	ghost: "outlined",
	outlined: "outlined",
	primary: "filled",
	secondary: "tonal",
	text: "text",
	tonal: "tonal",
};

const elevationOne = css`
	box-shadow: var(--md-sys-elevation-level-1);
`;

const variantStyles: Record<
	MaterialVariant,
	RuleSet<StyledButtonProperties>
> = {
	elevated: css<StyledButtonProperties>`
		background: var(--md-sys-color-surface-container-low);
		color: var(--md-sys-color-primary);
		${elevationOne}
		${({ $selected }: StyledButtonProperties) =>
			$selected &&
			css`
			background: var(--md-sys-color-primary);
			color: var(--md-sys-color-on-primary);
		`}
		&:hover:not(:disabled) {
			box-shadow: var(--md-sys-elevation-level-2);
		}
	`,
	filled: css<StyledButtonProperties>`
		background: var(--md-sys-color-primary);
		color: var(--md-sys-color-on-primary);
		${({ $selected, $toggle }: StyledButtonProperties) =>
			$toggle &&
			!$selected &&
			css`
			background: var(--md-sys-color-surface-container);
			color: var(--md-sys-color-on-surface-variant);
		`}
		&:hover:not(:disabled) { ${elevationOne} }
	`,
	outlined: css<StyledButtonProperties>`
		background: transparent;
		border-color: var(--md-sys-color-outline-variant);
		color: var(--md-sys-color-on-surface-variant);
		${({ $selected }: StyledButtonProperties) =>
			$selected &&
			css`
			background: var(--md-sys-color-inverse-surface);
			border-color: transparent;
			color: var(--md-sys-color-inverse-on-surface);
		`}
	`,
	text: css`
		background: transparent;
		color: var(--md-sys-color-primary);
	`,
	tonal: css<StyledButtonProperties>`
		background: var(--md-sys-color-secondary-container);
		color: var(--md-sys-color-on-secondary-container);
		${({ $selected }: StyledButtonProperties) =>
			$selected &&
			css`
			background: var(--md-sys-color-secondary);
			color: var(--md-sys-color-on-secondary);
		`}
		&:hover:not(:disabled) { ${elevationOne} }
	`,
};

const sizeStyles: Record<Size, ReturnType<typeof css>> = {
	lg: css`
		--button-height: 6rem;
		--button-icon-size: 2rem;
		--button-outline-width: 2px;
		--button-square-radius: var(--md-sys-shape-corner-extra-large);
		--button-pressed-radius: var(--md-sys-shape-corner-large);
		padding-inline: 3rem;
		gap: 0.75rem;
		font-size: 1.5rem;
		line-height: 1.333333;
		font-weight: 400;
		letter-spacing: 0;
	`,
	md: css`
		--button-height: 3.5rem;
		--button-icon-size: 1.5rem;
		--button-outline-width: 1px;
		--button-square-radius: var(--md-sys-shape-corner-large);
		--button-pressed-radius: var(--md-sys-shape-corner-medium);
		padding-inline: 1.5rem;
		gap: 0.5rem;
		font-size: 1rem;
		line-height: 1.5;
		font-weight: 500;
		letter-spacing: 0.009375rem;
	`,
	sm: css`
		--button-height: 2.5rem;
		--button-icon-size: 1.25rem;
		--button-outline-width: 1px;
		--button-square-radius: var(--md-sys-shape-corner-medium);
		--button-pressed-radius: var(--md-sys-shape-corner-small);
		padding-inline: 1rem;
		gap: 0.5rem;
		font-size: var(--md-sys-typescale-label-large-size);
		line-height: var(--md-sys-typescale-label-large-line-height);
		font-weight: var(--md-sys-typescale-label-large-weight);
		letter-spacing: var(--md-sys-typescale-label-large-tracking);
	`,
	xl: css`
		--button-height: 8.5rem;
		--button-icon-size: 2.5rem;
		--button-outline-width: 3px;
		--button-square-radius: var(--md-sys-shape-corner-extra-large);
		--button-pressed-radius: var(--md-sys-shape-corner-large);
		padding-inline: 4rem;
		gap: 1rem;
		font-size: 2rem;
		line-height: 1.25;
		font-weight: 400;
		letter-spacing: 0;
	`,
	xs: css`
		--button-height: 2rem;
		--button-icon-size: 1.25rem;
		--button-outline-width: 1px;
		--button-square-radius: var(--md-sys-shape-corner-medium);
		--button-pressed-radius: var(--md-sys-shape-corner-small);
		padding-inline: 0.75rem;
		gap: 0.25rem;
		font-size: var(--md-sys-typescale-label-large-size);
		line-height: var(--md-sys-typescale-label-large-line-height);
		font-weight: var(--md-sys-typescale-label-large-weight);
		letter-spacing: var(--md-sys-typescale-label-large-tracking);
	`,
};

/**
For elements that must look like a button. Use Button for actions.
*/
export const StyledButton = styled.button<StyledButtonProperties>`
	position: relative;
	isolation: isolate;
	display: inline-flex;
	flex-shrink: 0;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	min-width: max-content;
	min-height: var(--button-height);
	width: ${({ $fullWidth }) => ($fullWidth ? "100%" : "auto")};
	padding-block: 0;
	border: var(--button-outline-width) solid transparent;
	border-radius: ${({ $selected, $shape, $variant }) =>
		($shape === "square") === ($selected && $variant !== "text")
			? "max(calc(var(--button-height) / 2), calc(0.5lh + var(--button-outline-width)))"
			: "var(--button-square-radius)"};
	font-family: inherit;
	white-space: nowrap;
	cursor: pointer;
	transition: background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		box-shadow var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
		border-radius var(--md-sys-motion-duration-medium-2) var(--md-sys-motion-easing-standard);

	${({ $size }) => sizeStyles[$size]}
	${({ $variant }) => variantStyles[$variant]}

	/* Invisible extension keeps XS/S hit areas at least 48px without changing layout. */
	&::before {
		position: absolute;
		inset-block: min(0px, calc(50% - 24px));
		inset-inline: min(0px, calc(50% - 24px));
		content: "";
	}

	&::after {
		position: absolute;
		z-index: -1;
		inset: calc(-1 * var(--button-outline-width));
		border-radius: inherit;
		background: currentColor;
		content: "";
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}

	&:hover:not(:disabled)::after { opacity: 0.08; }
	&:focus-visible:not(:disabled)::after { opacity: 0.1; }
	&:active:not(:disabled)::after { opacity: 0.1; }
	&:active:not(:disabled) {
		border-radius: var(--button-pressed-radius);
	}
	&:focus-visible {
		outline: 3px solid var(--md-sys-color-secondary);
		outline-offset: 2px;
	}
	&:disabled {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		background: ${({ $variant }) =>
			$variant === "outlined" || $variant === "text"
				? "transparent"
				: "color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)"};
		border-color: ${({ $variant }) =>
			$variant === "outlined"
				? "color-mix(in srgb, var(--md-sys-color-on-surface) 10%, transparent)"
				: "transparent"};
		box-shadow: none;
		cursor: not-allowed;
	}
	&:disabled::before { pointer-events: none; }

	svg {
		width: var(--button-icon-size);
		height: var(--button-icon-size);
		flex-shrink: 0;
		color: inherit;
	}
	@supports (transition-timing-function: linear(0, 1)) {
		transition-timing-function: var(--md-sys-motion-easing-standard),
			var(--md-sys-motion-easing-standard), var(--md-sys-motion-easing-standard),
			var(--md-sys-motion-easing-standard), var(--md-sys-motion-easing-shape-spring);
	}
	@media (prefers-reduced-motion: reduce) {
		&, &::after { transition: none; }
	}
	@media (forced-colors: active) {
		forced-color-adjust: none;
		background: ButtonFace;
		color: ButtonText;
		border-color: ButtonText;
		box-shadow: none;
		&::after { display: none; }
		&:focus-visible { outline-color: Highlight; }
		${({ $selected }) =>
			$selected &&
			css`
			background: Highlight;
			color: HighlightText;
			border-color: Highlight;
		`}
		&:disabled {
			background: ButtonFace;
			color: GrayText;
			border-color: GrayText;
		}
	}
`;

const Button = ({
	$active,
	$selected,
	children,
	isFullWidth = false,
	shape = "round",
	size = "sm",
	type = "button",
	variant = "primary",
	...rest
}: ButtonProps): JSX.Element => {
	const pressed = rest["aria-pressed"] ?? $selected ?? $active;
	const isSelected = pressed === true || pressed === "true";
	return (
		<StyledButton
			{...rest}
			$fullWidth={isFullWidth}
			$selected={isSelected}
			$shape={shape}
			$size={size}
			$toggle={pressed !== undefined}
			$variant={variantNames[variant]}
			aria-pressed={pressed}
			type={type}
		>
			{children}
		</StyledButton>
	);
};
export default Button;
