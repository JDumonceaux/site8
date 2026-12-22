import { type HTMLAttributes, type JSX, memo, type ReactNode } from "react";
import styled from "styled-components";
import EndAdornment, {
	type EndAdornmentProps as EndAdornmentProperties,
} from "../adornments/EndAdornment";
import StartAdornment, {
	type StartAdornmentProps as StartAdornmentProperties,
} from "../adornments/StartAdornment";
import FooterRow, {
	type FooterRowProps as FooterRowProperties,
} from "../footer-row/FooterRow";
import LabelRow, {
	type LabelRowProps as LabelRowProperties,
} from "../label-row/LabelRow";
import { filledInputRowStyles } from "./filledInputRowStyles";
import TextFieldWrapper, { type TextFieldVariant } from "./TextFieldWrapper";

type LabelAlignment = "left" | "right";

type HorizontalFieldWrapperProps = Omit<
	HTMLAttributes<HTMLDivElement>,
	"onChange"
> & {
	/**
  Compact mode hides the entire footer row
  */
	compact?: boolean;
	/**
  Trailing adornment element
  */
	endAdornment?: ReactNode;
	/**
  Props for the trailing adornment
  */
	endAdornmentProps?: EndAdornmentProperties;
	/**
  Unique identifier for the wrapper
  */
	id?: string;
	/**
  Whether the field is required
  */
	isRequired?: boolean;
	label?: string;
	/**
  Alignment for label text
  */
	labelAlign?: LabelAlignment;
	/**
  Props for the label row (children are omitted)
  */
	labelProps?: Omit<LabelRowProperties, "children">;
	/**
  Fixed label width in pixels
  */
	labelWidth?: number;
	secondaryLabel?: string;
	/**
  Leading adornment element
  */
	startAdornment?: ReactNode;
	/**
  Props for the leading adornment
  */
	startAdornmentProps?: StartAdornmentProperties;
	readonly variant?: TextFieldVariant;
} & Omit<FooterRowProperties, "compact">;

const EMPTY_LABEL_PROPS: Omit<LabelRowProperties, "children"> = {};

const HorizontalFieldWrapper = memo(
	({
		children,
		endAdornment,
		endAdornmentProps,
		id,
		isRequired = false,
		label,
		labelAlign = "left",
		labelProps: labelProperties = EMPTY_LABEL_PROPS,
		labelWidth,
		secondaryLabel,
		startAdornment,
		startAdornmentProps,
		variant,
		...footerProperties
	}: HorizontalFieldWrapperProps): JSX.Element => {
		const {
			endAdornment: labelEndAdornment,
			...labelPropertiesWithoutAdornment
		} = labelProperties;

		return (
			<Container $variant={variant} id={id}>
				<HorizontalRow>
					<LabelColumn $labelWidth={labelWidth}>
						<LabelRow
							isRequired={isRequired}
							textAlign={labelAlign}
							{...(label !== undefined && { label })}
							{...(secondaryLabel !== undefined && { secondaryLabel })}
							{...labelPropertiesWithoutAdornment}
						/>
					</LabelColumn>
					<InputColumn>
						{labelEndAdornment ? (
							<LabelEndAdornment>{labelEndAdornment}</LabelEndAdornment>
						) : null}
						{variant ? (
							<TextFieldWrapper
								{...footerProperties}
								endAdornment={endAdornment}
								endAdornmentProps={endAdornmentProps}
								startAdornment={startAdornment}
								startAdornmentProps={startAdornmentProps}
								variant={variant}
							>
								{children}
							</TextFieldWrapper>
						) : (
							<>
								<InputRow>
									{startAdornment ? (
										<StartAdornment {...startAdornmentProps}>
											{startAdornment}
										</StartAdornment>
									) : null}
									{children}
									{endAdornment ? (
										<EndAdornment {...endAdornmentProps}>
											{endAdornment}
										</EndAdornment>
									) : null}
								</InputRow>
								<FooterRow {...footerProperties} />
							</>
						)}
					</InputColumn>
				</HorizontalRow>
			</Container>
		);
	},
);
HorizontalFieldWrapper.displayName = "HorizontalFieldWrapper";
export default HorizontalFieldWrapper;

const getHoverLabelColor = (variant: TextFieldVariant): string =>
	variant === "outlined"
		? "var(--md-sys-color-on-surface)"
		: "var(--md-sys-color-on-surface-variant)";

const Container = styled.div<{ readonly $variant?: TextFieldVariant }>`
  display: flex;
  flex-direction: column;
  width: 100%;

  ${({ $variant }) =>
		$variant
			? `
  --horizontal-label-color: var(--md-sys-color-on-surface-variant);

  &:where(:hover) {
    --horizontal-label-color: ${getHoverLabelColor($variant)};
  }

  &:focus-within {
    --horizontal-label-color: var(--md-sys-color-primary);
  }

  &:has(:is(input, textarea, select)[aria-invalid="true"]) {
    --horizontal-label-color: var(--md-sys-color-error);
  }

  &:has(:is(input, textarea, select):disabled) {
    --horizontal-label-color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
  }

  label > div > div:first-child {
    color: var(--horizontal-label-color);
  }
  `
			: ""}
`;

const HorizontalRow = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  width: 100%;
`;

const LabelColumn = styled.div<{ $labelWidth?: number }>`
  width: ${({ $labelWidth }) =>
		$labelWidth ? `${String($labelWidth)}px` : "auto"};
  max-width: ${({ $labelWidth }) =>
		$labelWidth ? `${String($labelWidth)}px` : "100%"};
  min-width: 0;
  flex-shrink: 0;
  padding-top: 1.125rem;
`;

const InputColumn = styled.div`
  width: 100%;
  min-width: 0;
`;

const LabelEndAdornment = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-left: auto;
  min-height: 1rem;
`;

const InputRow = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  min-height: 3.5rem;
  ${filledInputRowStyles}
`;
