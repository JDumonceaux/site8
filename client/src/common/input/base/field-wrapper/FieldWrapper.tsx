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

export type FieldWrapperProps = Omit<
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
  Allow the wrapper/input row to stretch in flex layouts
  */
	fillAvailableHeight?: boolean;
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
  Props for the label row (children are omitted)
  */
	labelProps?: Omit<LabelRowProperties, "children">;
	secondaryLabel?: string;
	/**
  Leading adornment element
  */
	startAdornment?: ReactNode;
	/**
  Props for the leading adornment
  */
	startAdornmentProps?: StartAdornmentProperties;
} & Omit<FooterRowProperties, "compact">;

const EMPTY_LABEL_PROPS: Omit<LabelRowProperties, "children"> = {};

const FieldWrapper = memo(
	({
		children,
		endAdornment,
		endAdornmentProps,
		fillAvailableHeight = false,
		id,
		isRequired = false,
		label,
		labelProps: labelProperties = EMPTY_LABEL_PROPS,
		secondaryLabel,
		startAdornment,
		startAdornmentProps,
		...footerProperties
	}: FieldWrapperProps): JSX.Element => {
		return (
			<Container $fillAvailableHeight={fillAvailableHeight} id={id}>
				<LabelRow
					isFloating={
						typeof footerProperties.fieldLength === "number" &&
						footerProperties.fieldLength > 0
					}
					isRequired={isRequired}
					{...(label !== undefined && { label })}
					{...(secondaryLabel !== undefined && { secondaryLabel })}
					{...labelProperties}
				/>
				<InputRow $fillAvailableHeight={fillAvailableHeight}>
					{startAdornment ? (
						<StartAdornment {...startAdornmentProps}>
							{startAdornment}
						</StartAdornment>
					) : null}
					{children}
					{endAdornment ? (
						<EndAdornment {...endAdornmentProps}>{endAdornment}</EndAdornment>
					) : null}
				</InputRow>
				<FooterRow {...footerProperties} />
			</Container>
		);
	},
);
FieldWrapper.displayName = "FieldWrapper";
export default FieldWrapper;

const Container = styled.div<{
	readonly $fillAvailableHeight: boolean;
}>`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 0;
  flex: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "1 1 auto" : "initial"};

  > label {
    position: absolute;
    top: 1.25rem;
    left: 1rem;
    z-index: 2;
    max-width: calc(100% - 1.5rem);
    pointer-events: none;
  }

  &:focus-within > label,
  &:has(:is(input, textarea):not(:placeholder-shown)) > label,
  &:has(select:has(option:checked:not([value=""]))) > label {
    top: 0.5rem;
  }

  &:focus-within > label > div > div:first-child,
  &:has(:is(input, textarea):not(:placeholder-shown)) > label > div > div:first-child,
  &:has(select:has(option:checked:not([value=""]))) > label > div > div:first-child {
    font-size: var(--font-size-xs);
    line-height: 1.25rem;
  }

  &:focus-within input,
  &:has(input:not(:placeholder-shown)) input,
  &:has(select:has(option:checked:not([value=""]))) select {
    padding-top: 1.25rem;
    padding-bottom: 0.25rem;
  }
`;

const InputRow = styled.div<{
	readonly $fillAvailableHeight: boolean;
}>`
  display: flex;
  align-items: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "stretch" : "center"};
  flex: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "1 1 auto" : "initial"};
  min-height: 3.5rem;
  width: 100%;
  ${filledInputRowStyles}
`;
