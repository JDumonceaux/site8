import type { ButtonHTMLAttributes, HTMLAttributes, JSX } from "react";
import styled, { css } from "styled-components";

type CardVariant = "elevated" | "filled" | "outlined";

type CardProps = HTMLAttributes<HTMLDivElement> & {
	readonly as?: "article" | "aside" | "div" | "section";
	readonly variant?: CardVariant;
};

type CardActionProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	readonly variant?: CardVariant;
};

const surfaceStyles = css<{ $variant: CardVariant }>`
	box-sizing: border-box;
	border: 1px solid ${({ $variant }) =>
		$variant === "outlined"
			? "var(--md-sys-color-outline-variant)"
			: "transparent"};
	border-radius: var(--md-sys-shape-corner-medium);
	background: ${({ $variant }) => {
		if ($variant === "elevated")
			return "var(--md-sys-color-surface-container-low)";
		if ($variant === "filled")
			return "var(--md-sys-color-surface-container-highest)";
		return "var(--md-sys-color-surface)";
	}};
	color: var(--md-sys-color-on-surface);
	box-shadow: ${({ $variant }) =>
		$variant === "elevated" ? "var(--md-sys-elevation-level-1)" : "none"};
`;

const Surface = styled.div<{ $variant: CardVariant }>`
	${surfaceStyles}
	display: flex;
	flex-direction: column;
`;

const ActionSurface = styled.button<{ $variant: CardVariant }>`
	${surfaceStyles}
	position: relative;
	display: block;
	min-width: 48px;
	min-height: 48px;
	overflow: hidden;
	padding: 0;
	font: inherit;
	text-align: start;
	cursor: pointer;

	&::before {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: var(--md-sys-color-on-surface);
		content: "";
		opacity: 0;
		pointer-events: none;
		transform: scale(0);
		transition: transform var(--md-sys-motion-duration-medium-2) var(--md-sys-motion-easing-standard-decelerate),
			opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
	&::after {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		background: var(--md-sys-color-on-surface);
		content: "";
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}
	&:hover:not(:disabled)::after { opacity: 0.08; }
	&:active:not(:disabled)::after { opacity: 0.1; }
	&:active:not(:disabled)::before { opacity: 0.1; transform: scale(2); }
	&:focus-visible { outline: 3px solid var(--md-sys-color-secondary); outline-offset: 2px; }
	&:disabled { opacity: 0.38; cursor: not-allowed; box-shadow: none; }
	@media (prefers-reduced-motion: reduce) { &::before, &::after { transition: none; } }
	@media (forced-colors: active) {
		border-color: ButtonText;
		&::before, &::after { display: none; }
		&:focus-visible { outline-color: Highlight; }
		&:disabled { border-color: GrayText; color: GrayText; opacity: 1; }
	}
`;

const Card = ({
	as,
	variant = "outlined",
	...rest
}: CardProps): JSX.Element => <Surface {...rest} $variant={variant} as={as} />;

/**
A whole-card action must not contain other interactive elements.
*/
export const CardAction = ({
	type = "button",
	variant = "outlined",
	...rest
}: CardActionProps): JSX.Element => (
	<ActionSurface {...rest} $variant={variant} type={type} />
);

export default Card;

export const CardHeader = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 0.5rem 1rem;
	border-bottom: 1px solid var(--md-sys-color-outline-variant);
`;

export const CardTitle = styled.span``;

export const CardContent = styled.div`
	display: flex;
	flex-direction: column;
	flex: 1 1 auto;
	min-height: 0;
	padding: 0.5rem 1rem;
	gap: 0.25rem;
`;

export const CardActions = styled.div`
	display: flex;
	justify-content: flex-end;
	gap: 0.35rem;
	padding: 0.5rem 1rem;
	border-top: 1px solid var(--md-sys-color-outline-variant);
`;
