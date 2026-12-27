import type { TooltipProps as TooltipProperties } from "@common/tooltip/Tooltip";
import * as Label from "@radix-ui/react-label";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import type { JSX, LabelHTMLAttributes, Ref } from "react";
import styled from "styled-components";
import Tooltip from "../tooltip/Tooltip";

/* Note: If you use htmlFor (or for) attribute,
   clicking on the label doesn't seem to select the input */

export type LabelRowProps = Omit<
	LabelHTMLAttributes<HTMLLabelElement>,
	"autoComplete" | "children" | "onBlur" | "onChange" | "onClick" | "ref"
> & {
	/**
  Additional description tooltip
  */
	description?: string;
	/**
  Trailing element (e.g. help icon)
  */
	endAdornment?: React.ReactNode;
	/**
	Line height for the floating label.
	*/
	floatingLineHeight?: string;
	/**
  ID of the associated input
  */
	id?: string;
	/**
  Whether an M3 filled label is in the floated state
  */
	isFloating?: boolean;
	/**
  Marks the field required
  */
	isRequired?: boolean;
	/**
  Visible label text
  */
	label?: string;
	labelAdornment?: React.ReactNode;
	/**
  Ref forwarded to the label element
  */
	ref?: Ref<HTMLLabelElement>;
	/**
  Accessible text for required marker
  */
	requiredText?: string;
	/**
  Optional secondary label text
  */
	secondaryLabel?: string;
	/**
  Alignment of label text
  */
	textAlign?: "left" | "right";
	/**
  Props for the required-tooltip asterisk
  */
	tooltipProps?: TooltipProperties;
};

const LabelRow = ({
	description,
	endAdornment,
	floatingLineHeight = "20px",
	id,
	isFloating = false,
	isRequired = false,
	label,
	labelAdornment,
	ref,
	requiredText = "Required",
	secondaryLabel,
	textAlign = "left",
	tooltipProps,
	...rest
}: LabelRowProps): JSX.Element => {
	return (
		<Label.Root htmlFor={id} ref={ref} {...rest}>
			<Row>
				<Text
					$floatingLineHeight={floatingLineHeight}
					$isFloating={isFloating}
					$textAlign={textAlign}
				>
					{label}
					{labelAdornment}
					{secondaryLabel ? (
						<>
							{" "}
							<SecondaryText>{secondaryLabel}</SecondaryText>
						</>
					) : null}
					{isRequired ? (
						<>
							<VisuallyHidden.Root>{requiredText}</VisuallyHidden.Root>
							<Tooltip.Asterix
								content="Required"
								triggerColor="currentColor"
								{...tooltipProps}
							/>
						</>
					) : null}
				</Text>
				{description ? <Tooltip.QuestionMark content={description} /> : null}
				{endAdornment}
			</Row>
		</Label.Root>
	);
};
export default LabelRow;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 1.25rem;
  padding: 0;
  > *:first-child {
    flex: 1;
  }
`;

const Text = styled.div<{
	readonly $floatingLineHeight: string;
	readonly $isFloating: boolean;
	readonly $textAlign: "left" | "right";
}>`
  color: var(--md-sys-color-on-surface-variant);
  font-size: ${({ $isFloating }) =>
		$isFloating
			? "var(--md-sys-typescale-body-small-size, 12px)"
			: "var(--md-sys-typescale-body-large-size, 16px)"};
  font-weight: 400;
  line-height: ${({ $floatingLineHeight, $isFloating }) => ($isFloating ? $floatingLineHeight : "1.5rem")};
  letter-spacing: ${({ $isFloating }) => ($isFloating ? "0.025rem" : "0.03125rem")};
  text-align: ${({ $textAlign }) => $textAlign};
  min-width: 0;
  overflow-x: clip;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition:
    font-size var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
    line-height var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard),
    color var(--md-sys-motion-duration-short-3) var(--md-sys-motion-easing-standard);

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const SecondaryText = styled.span`
  color: inherit;
`;
