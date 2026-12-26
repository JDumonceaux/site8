import useGetId from "@hooks/useGetId";
import {
	type ChangeEvent,
	type JSX,
	type TextareaHTMLAttributes,
	useRef,
	useState,
} from "react";
import styled, { css } from "styled-components";
import ClearAdornment from "../base/adornments/ClearAdornment";
import { createValueChangeEvent } from "../base/createValueChangeEvent";
import type { FieldWrapperProps as FieldWrapperProperties } from "../base/field-wrapper/FieldWrapper";
import TextFieldWrapper, {
	type TextFieldVariant,
} from "../base/field-wrapper/TextFieldWrapper";
import {
	getFieldFeedback,
	withRequiredHint,
} from "../base/footer-row/fieldFeedback";

// Most attributes have an effect on only
// a specific subset of input types. In addition, the way some
// attributes impact an input depends on the input type,
// impacting different input types in different ways.

// https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input
//
// ACCESSIBILITY: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-readonly

type TextAreaRootProperties = Omit<
	TextareaHTMLAttributes<HTMLTextAreaElement>,
	"name" | "ref" | "rows"
>;

type TextAreaAddProperties = {
	readonly fillAvailableHeight?: boolean;
	readonly isClearable?: boolean;
	readonly ref?: React.RefObject<HTMLTextAreaElement>;
	readonly rows: number;
	readonly variant?: TextFieldVariant;
};

type TextAreaProperties = TextAreaRootProperties &
	TextAreaAddProperties &
	FieldWrapperProperties;

const isClearShown = (
	isClearable: boolean,
	value: string,
	{ disabled, readOnly }: Pick<TextAreaRootProperties, "disabled" | "readOnly">,
): boolean => isClearable && value.length > 0 && !disabled && !readOnly;

const getLabelProperties = (
	currentId: string,
	labelProps: FieldWrapperProperties["labelProps"],
	clearAdornment: JSX.Element | undefined,
): FieldWrapperProperties["labelProps"] => ({
	...labelProps,
	endAdornment: clearAdornment ? (
		<>
			{clearAdornment}
			{labelProps?.endAdornment}
		</>
	) : (
		labelProps?.endAdornment
	),
	htmlFor: currentId,
	id: `${currentId}-label`,
});

/**
 * A textarea with integrated label, error display, and adornments.
 */
const TextArea = ({
	compact,
	endAdornment,
	endAdornmentProps,
	errors,
	fillAvailableHeight = false,
	footerEndAdornment,
	id,
	isClearable = false,
	isRequired: propertyIsRequired,
	isShowCounter,
	label,
	labelProps,
	maxLength,
	messageAdornment,
	messages,
	onChange,
	ref,
	required,
	rows,
	secondaryLabel,
	startAdornment,
	startAdornmentProps,
	variant = "outlined",
	// All remaining props
	...restProperties
}: TextAreaProperties): JSX.Element | null => {
	const currentId = useGetId(id);
	const temporaryRef = useRef<HTMLTextAreaElement>(null);
	const localRef = ref ?? temporaryRef;
	const [uncontrolledInputValue, setUncontrolledInputValue] = useState(
		String(restProperties.defaultValue ?? ""),
	);
	const isControlled = restProperties.value !== undefined;
	const textAreaValue = String(
		isControlled ? (restProperties.value ?? "") : uncontrolledInputValue,
	);
	if (isControlled && uncontrolledInputValue !== textAreaValue) {
		setUncontrolledInputValue(textAreaValue);
	}

	// Use explicitly passed isRequired, fall back to required HTML attribute
	const isRequired = propertyIsRequired === true || required === true;
	const fieldMessages = withRequiredHint(messages, isRequired);
	const feedback = getFieldFeedback(
		{ compact, errors, isShowCounter, messages: fieldMessages },
		currentId,
		restProperties["aria-describedby"],
	);
	const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
		if (!isControlled) {
			setUncontrolledInputValue(event.target.value);
		}

		onChange?.(event);
	};

	const handleClear = (): void => {
		if (!isControlled && localRef.current) {
			localRef.current.value = "";
		}

		if (!isControlled) {
			setUncontrolledInputValue("");
		}

		onChange?.(createValueChangeEvent<HTMLTextAreaElement>(""));
		localRef.current?.focus();
	};

	const resolvedLabelProperties = getLabelProperties(
		currentId,
		labelProps,
		isClearShown(isClearable, textAreaValue, restProperties) ? (
			<ClearAdornment onClick={handleClear} />
		) : undefined,
	);

	return (
		<TextFieldWrapper
			counterId={feedback.counterId}
			disabled={restProperties.disabled}
			endAdornment={endAdornment}
			endAdornmentProps={endAdornmentProps}
			errors={errors}
			fieldLength={textAreaValue.length}
			fillAvailableHeight={fillAvailableHeight}
			footerEndAdornment={footerEndAdornment}
			isRequired={isRequired}
			isShowCounter={isShowCounter}
			label={label}
			labelProps={resolvedLabelProperties}
			maxLength={maxLength}
			messageAdornment={messageAdornment}
			messageId={feedback.messageId}
			messages={fieldMessages}
			secondaryLabel={[
				secondaryLabel,
				restProperties.readOnly ? "(Read only)" : undefined,
			]
				.filter(Boolean)
				.join(" ")}
			startAdornment={startAdornment}
			startAdornmentProps={startAdornmentProps}
			{...(compact !== undefined && { compact })}
			{...restProperties}
			hasPlaceholder={Boolean(restProperties.placeholder)}
			variant={variant}
		>
			<StyledTextArea
				$fillAvailableHeight={fillAvailableHeight}
				$rows={rows}
				$variant={variant}
				id={currentId}
				name={currentId}
				onChange={handleChange}
				ref={localRef}
				rows={rows}
				{...restProperties}
				aria-describedby={feedback.describedBy}
				aria-invalid={feedback.hasError || restProperties["aria-invalid"]}
				maxLength={maxLength}
				required={isRequired}
			/>
		</TextFieldWrapper>
	);
};
export default TextArea;

const autoGrowStyles = css<{
	readonly $rows: number;
	readonly $variant: TextFieldVariant;
}>`
  @supports (field-sizing: content) {
    --text-area-min-height: calc(
      ${({ $rows }) => $rows} * 1lh + ${({ $variant }) => ($variant === "filled" ? "2.75rem" : "2rem")}
    );
    min-height: var(--text-area-min-height);
    max-height: max(var(--text-area-min-height), 60dvh);
    field-sizing: content;
  }
`;

const StyledTextArea = styled.textarea<{
	readonly $fillAvailableHeight: boolean;
	readonly $rows: number;
	readonly $variant: TextFieldVariant;
}>`
  box-sizing: border-box;
  color: var(--md-sys-color-on-surface);
  font-family: inherit;
  font-size: var(--font-size-md);
  background-color: transparent;
  letter-spacing: 0.03125rem;
  line-height: 1.5rem;
  padding: 1rem;
  border: none;
  border-radius: 0;
  width: 100%;
  min-width: 0;
  flex: 1 1 auto;
  height: ${({ $fillAvailableHeight }) =>
		$fillAvailableHeight ? "100%" : "auto"};
  min-height: 3.5rem;
  resize: vertical;

  ${({ $fillAvailableHeight }) => !$fillAvailableHeight && autoGrowStyles}

  &::placeholder {
    color: var(--md-sys-color-on-surface-variant);
  }

  &:focus,
  &:focus-visible {
    outline: none;
  }

  &:disabled {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
    cursor: not-allowed;
  }
`;
