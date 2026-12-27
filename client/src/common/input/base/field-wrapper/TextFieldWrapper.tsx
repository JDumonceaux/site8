import { ErrorIcon } from "@common/icons";
import { parseCssPixels } from "@lib/utils/parseCssPixels";
import { type JSX, useLayoutEffect, useRef, useState } from "react";
import styled, { css } from "styled-components";
import EndAdornment from "../adornments/EndAdornment";
import StartAdornment from "../adornments/StartAdornment";
import FooterRow from "../footer-row/FooterRow";
import LabelRow from "../label-row/LabelRow";
import type { FieldWrapperProps } from "./FieldWrapper";

export type TextFieldVariant = "filled" | "outlined";

type TextFieldWrapperProps = FieldWrapperProps & {
	readonly hasPlaceholder?: boolean;
	readonly isSearchBar?: boolean;
	readonly variant?: TextFieldVariant;
};

const TextFieldWrapper = ({
	children,
	endAdornment,
	endAdornmentProps,
	fillAvailableHeight = false,
	hasPlaceholder = false,
	id,
	isRequired = false,
	isSearchBar = false,
	label,
	labelProps,
	secondaryLabel,
	startAdornment,
	startAdornmentProps,
	variant = "outlined",
	...footerProperties
}: TextFieldWrapperProps): JSX.Element => {
	const [isFocused, setIsFocused] = useState(false);
	const controlRef = useRef<HTMLDivElement>(null);
	const hasLabel = [label, secondaryLabel, labelProps?.labelAdornment].some(
		Boolean,
	);
	const isFloating =
		hasLabel &&
		[
			isFocused,
			footerProperties.fieldLength,
			hasPlaceholder,
			startAdornment,
		].some(Boolean);

	useLayoutEffect(() => {
		const control = controlRef.current;
		const adornment = control?.querySelector<HTMLElement>(
			"[data-text-field-start-adornment]",
		);
		if (!startAdornment || !control || !adornment) {
			control?.style.removeProperty("--text-field-label-offset");
			return undefined;
		}
		const alignLabel = (): void => {
			const adornmentStyle = getComputedStyle(adornment);
			const margin =
				parseCssPixels(adornmentStyle.marginInlineStart) +
				parseCssPixels(adornmentStyle.marginInlineEnd);
			const input = control.querySelector("input, textarea, select");
			const padding = input
				? parseCssPixels(getComputedStyle(input).paddingInlineStart)
				: 16;
			control.style.setProperty(
				"--text-field-label-offset",
				`${adornment.getBoundingClientRect().width + margin + padding}px`,
			);
		};
		alignLabel();
		const observer = new ResizeObserver(alignLabel);
		observer.observe(adornment);
		return () => {
			observer.disconnect();
		};
	}, [startAdornment]);

	return (
		<Container $fillAvailableHeight={fillAvailableHeight} id={id}>
			<Control
				$fillAvailableHeight={fillAvailableHeight}
				$hasStartAdornment={Boolean(startAdornment)}
				$isFloating={isFloating}
				$isSearchBar={isSearchBar}
				$variant={variant}
				onBlurCapture={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget)) {
						setIsFocused(false);
					}
				}}
				onFocusCapture={() => {
					setIsFocused(true);
				}}
				ref={controlRef}
			>
				<LabelLine
					$isFloating={isFloating}
					$isSearchBar={isSearchBar}
					$variant={variant}
				>
					{hasLabel ? (
						<LabelRow
							{...labelProps}
							endAdornment={undefined}
							floatingLineHeight="16px"
							isFloating={isFloating}
							isRequired={isRequired}
							label={label}
							secondaryLabel={secondaryLabel}
						/>
					) : null}
				</LabelLine>
				<InputRow $fillAvailableHeight={fillAvailableHeight}>
					{startAdornment ? (
						<StartAdornment {...startAdornmentProps}>
							{startAdornment}
						</StartAdornment>
					) : null}
					{children}
					{endAdornment || labelProps?.endAdornment ? (
						<EndAdornment {...endAdornmentProps}>
							{labelProps?.endAdornment}
							{endAdornment}
						</EndAdornment>
					) : null}
					<ErrorIndicator>
						<ErrorIcon />
					</ErrorIndicator>
				</InputRow>
			</Control>
			<FooterRow {...footerProperties} />
		</Container>
	);
};

export default TextFieldWrapper;

const Container = styled.div<{ readonly $fillAvailableHeight: boolean }>`
	display: flex;
	flex-direction: column;
	width: 100%;
	min-width: 0;
	min-height: 0;
	flex: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "1 1 auto" : "initial"};
`;

const Control = styled.div<{
	readonly $fillAvailableHeight: boolean;
	readonly $hasStartAdornment: boolean;
	readonly $isFloating: boolean;
	readonly $isSearchBar: boolean;
	readonly $variant: TextFieldVariant;
}>`
	--text-field-indicator-color: ${({ $variant }) =>
		$variant === "filled"
			? "var(--md-sys-color-on-surface-variant)"
			: "var(--md-sys-color-outline)"};
	--text-field-indicator-width: 1px;
	--text-field-leading-color: var(--md-sys-color-on-surface-variant);
	--text-field-trailing-color: var(--md-sys-color-on-surface-variant);
	--text-field-label-offset: ${({ $hasStartAdornment }) =>
		$hasStartAdornment ? "3.25rem" : "1rem"};
	position: relative;
	min-width: 0;
	min-height: 3.5rem;
	flex: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "1 1 auto" : "initial"};
	background: ${({ $variant }) =>
		$variant === "filled"
			? "var(--md-sys-color-surface-container-highest)"
			: "transparent"};
	border-radius: ${({ $variant }) =>
		$variant === "filled" ? "0.25rem 0.25rem 0 0" : "0.25rem"};
	transition: background-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);

	&::before {
		position: absolute;
		inset: 0;
		border-top: ${({ $variant }) =>
			$variant === "outlined"
				? "var(--text-field-indicator-width) solid var(--text-field-indicator-color)"
				: "none"};
		border-radius: inherit;
		content: "";
		pointer-events: none;
		opacity: ${({ $isFloating }) => ($isFloating ? 0 : 1)};
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			border-width var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}

	&::after {
		position: absolute;
		inset: 0;
		border: ${({ $variant }) =>
			$variant === "outlined"
				? "var(--text-field-indicator-width) solid var(--text-field-indicator-color)"
				: "none"};
		border-top: 0;
		border-bottom: var(--text-field-indicator-width) solid var(--text-field-indicator-color);
		border-radius: inherit;
		content: "";
		pointer-events: none;
		transition: border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			border-width var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}

	&:where(:hover):where(:not(:has(:is(input, textarea, select):disabled))) {
		--text-field-indicator-color: var(--md-sys-color-on-surface);
		${({ $variant }) =>
			$variant === "filled"
				? "background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, var(--md-sys-color-surface-container-highest));"
				: ""}
	}

	&:focus-within {
		--text-field-indicator-color: var(--md-sys-color-primary);
		--text-field-indicator-width: 3px;
	}

	&:has(:is(input, textarea, select)[aria-invalid="true"]) {
		--text-field-indicator-color: var(--md-sys-color-error);
		--text-field-trailing-color: var(--md-sys-color-error);
	}

	&:has(:is(input, textarea, select):disabled) {
		--text-field-indicator-color: color-mix(in srgb, var(--md-sys-color-on-surface) ${({ $variant }) => ($variant === "filled" ? "38%" : "12%")}, transparent);
		--text-field-indicator-width: 1px;
		--text-field-leading-color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
		--text-field-trailing-color: var(--text-field-leading-color);
		${({ $variant }) =>
			$variant === "filled"
				? "background: color-mix(in srgb, var(--md-sys-color-on-surface) 4%, transparent);"
				: ""}
	}

	:where(input, textarea, select) {
		caret-color: var(--md-sys-color-primary);
	}

	&:has([aria-invalid="true"]) :where(input, textarea) {
		caret-color: var(--md-sys-color-error);
	}

	&:has(:is(input, textarea, select):disabled) :where(svg, button) {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
	}

	@media (prefers-reduced-motion: reduce) {
		&, &::before, &::after {
			transition: none;
		}
	}

	${({ $isFloating, $variant }) =>
		$variant === "filled" && $isFloating
			? `
		input, select { padding-top: 1.25rem; padding-bottom: 0.25rem; }
		textarea { padding-top: 1.75rem; }
	`
			: ""}

	${({ $isSearchBar }) =>
		$isSearchBar &&
		css`
			background: var(--md-sys-color-surface-container-high);
			border-radius: 9999px;
			--text-field-leading-color: var(--md-sys-color-on-surface);

			&::before, &::after {
				border: none;
			}

			&:hover:not(:has(input:disabled)) {
				background: color-mix(in srgb, var(--md-sys-color-on-surface) 8%, var(--md-sys-color-surface-container-high));
			}

			&:focus-within {
				box-shadow: 0 0 0 2px var(--md-sys-color-secondary);
			}

			&:has(input[aria-invalid="true"]) {
				box-shadow: 0 0 0 2px var(--md-sys-color-error);
			}

			&:has(input:disabled) {
				background: color-mix(in srgb, var(--md-sys-color-on-surface) 4%, transparent);
			}

			@media (forced-colors: active) {
				outline: 1px solid CanvasText;

				&:focus-within { outline: 2px solid Highlight; }
			}

			input {
				padding-inline-start: 0.25rem;
			}
		`}
`;

const LabelLine = styled.div<{
	readonly $isFloating: boolean;
	readonly $isSearchBar: boolean;
	readonly $variant: TextFieldVariant;
}>`
	position: relative;
	top: 0;
	z-index: 1;
	display: flex;
	align-items: center;
	width: 100%;
	height: 0;
	pointer-events: none;

	&::before,
	&::after {
		border-top: ${({ $isSearchBar, $variant }) =>
			$variant === "outlined" && !$isSearchBar
				? "var(--text-field-indicator-width) solid var(--text-field-indicator-color)"
				: "none"};
		content: "";
		transition: opacity var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			border-color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			border-width var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
		opacity: ${({ $isFloating }) => ($isFloating ? 1 : 0)};
	}

	&::before {
		width: calc(var(--text-field-label-offset) - 0.25rem);
		flex-shrink: 0;
	}

	&::after {
		flex: 1;
	}

	> label {
		position: relative;
		top: ${({ $isFloating, $variant }) => {
			if (!$isFloating) return "1.75rem";
			return $variant === "filled" ? "1rem" : "0";
		}};
		inset-inline-start: ${({ $isFloating, $variant }) =>
			$isFloating && $variant === "outlined" ? "0" : "0.25rem"};
		flex-shrink: 0;
		max-width: calc(100% - var(--text-field-label-offset) - 0.5rem);
		padding: ${({ $isFloating, $variant }) =>
			$isFloating && $variant === "outlined" ? "0 0.25rem" : "0"};
		color: var(--md-sys-color-on-surface-variant);
		pointer-events: auto;
		transition: top var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
			color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);
	}

	${Control}:where(:hover):where(:not(:has(:is(input, textarea, select):disabled))) & > label {
		${({ $variant }) =>
			$variant === "outlined" ? "color: var(--md-sys-color-on-surface);" : ""}
	}

	${Control}:focus-within & > label {
		color: var(--md-sys-color-primary);
	}

	${Control}:has(:is(input, textarea, select)[aria-invalid="true"]) & > label {
		color: var(--text-field-trailing-color);
	}

	${Control}:has(:is(input, textarea, select):disabled) & > label {
		color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
	}

	> label > div {
		min-height: ${({ $isFloating }) => ($isFloating ? "1rem" : "1.25rem")};
	}

	> label > div > div:first-child {
		color: inherit;
		white-space: nowrap;
	}

	@media (prefers-reduced-motion: reduce) {
		&::before, &::after, > label {
			transition: none;
		}
	}
`;

const ErrorIndicator = styled.span`
	display: none;
	flex-shrink: 0;
	margin-inline: 0 12px;
	color: var(--md-sys-color-error);

	${Control}:has(:is(input, textarea, select)[aria-invalid="true"]):not(:has(:is(input, textarea, select):disabled)) & {
		display: inline-flex;
	}
`;

const InputRow = styled.div<{ readonly $fillAvailableHeight: boolean }>`
	display: flex;
	align-items: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "stretch" : "center"};
	width: 100%;
	min-width: 0;
	min-height: 3.5rem;
	height: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "100%" : "auto"};
`;
