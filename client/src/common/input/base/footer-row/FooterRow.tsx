import type { FieldError } from "@types";
import { type JSX, memo, type ReactNode } from "react";

import styled from "styled-components";
import { type FieldMessages, getFieldFeedback } from "./fieldFeedback";

export type FooterRowProps = {
	/**
  Compact mode hides the entire footer row
  */
	compact?: boolean;
	readonly counterId?: string;
	readonly disabled?: boolean;
	/**
  Validation errors for the field
  */
	errors?: FieldError[];
	/**
  Current length of the field value
  */
	fieldLength?: number;
	/**
  Optional element shown at the end of the footer row
  */
	footerEndAdornment?: ReactNode;
	/**
  Whether to display the length counter
  */
	isShowCounter?: boolean;
	/**
  Maximum allowed length
  */
	maxLength?: number;
	/**
	Optional action shown immediately after the message text.
	*/
	messageAdornment?: ReactNode;
	readonly messageId?: string;
	/**
  Optional contextual messages shown below the field
  */
	messages?: FieldMessages;
};

const FooterRow = memo(
	({
		compact = false,
		counterId,
		disabled = false,
		errors,
		fieldLength = 0,
		footerEndAdornment,
		isShowCounter = false,
		maxLength = 0,
		messageAdornment,
		messageId,
		messages,
	}: FooterRowProps): JSX.Element | null => {
		if (compact) {
			return null;
		}

		const { message: footerMessage, tone: messageTone } = getFieldFeedback({
			errors,
			messages,
		});

		return (
			<Row $disabled={disabled}>
				<MessageText
					$disabled={disabled}
					$tone={messageTone}
					id={messageId}
					role={messageTone === "error" && !disabled ? "alert" : undefined}
				>
					{footerMessage && messageAdornment ? (
						<MessageContent>
							<span>{footerMessage}</span>
							{messageAdornment}
						</MessageContent>
					) : (
						footerMessage
					)}
				</MessageText>
				<EndContent>
					{isShowCounter ? (
						<Counter
							aria-label={`Character count: ${fieldLength} of ${maxLength}`}
							id={counterId}
						>{`${fieldLength}/${maxLength}`}</Counter>
					) : null}
					{footerEndAdornment ? (
						<FooterEndAdornment>{footerEndAdornment}</FooterEndAdornment>
					) : null}
				</EndContent>
			</Row>
		);
	},
);
FooterRow.displayName = "FooterRow";
export default FooterRow;

const Row = styled.div<{ $disabled: boolean }>`
  --field-supporting-color: ${({ $disabled }) =>
		$disabled
			? "color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent)"
			: "var(--md-sys-color-on-surface-variant)"};
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 1.25rem;
  padding: 0.25rem 1rem 0;
  gap: 1rem;
  font-size: var(--font-size-xs);
  line-height: 1rem;
  letter-spacing: 0.025rem;

  & > *:first-child {
    flex: 1;
  }
`;

const MessageText = styled.div<{
	$disabled: boolean;
	$tone: "error" | "info" | "warning";
}>`
  color: ${({ $disabled, $tone }) => {
		if ($disabled) {
			return "var(--field-supporting-color)";
		}
		if ($tone === "error") {
			return "var(--md-sys-color-error)";
		}

		return $tone === "warning"
			? "var(--md-sys-color-tertiary)"
			: "var(--field-supporting-color)";
	}};

`;

const Counter = styled.div`
  color: var(--field-supporting-color);
  white-space: nowrap;
`;

const MessageContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
`;

const EndContent = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;

const FooterEndAdornment = styled.div`
  display: inline-flex;
  align-items: center;
`;
