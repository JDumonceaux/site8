import { ExpandIcon } from "@common/icons";
import useGetId from "@hooks/useGetId";
import type { ListItem } from "@types";
import { type JSX, type SelectHTMLAttributes, useEffect, useRef } from "react";
import styled from "styled-components";
import type { FieldWrapperProps as FieldWrapperProperties } from "../base/field-wrapper/FieldWrapper";
import HorizontalFieldWrapper from "../base/field-wrapper/HorizontalFieldWrapper";
import TextFieldWrapper, {
	type TextFieldVariant,
} from "../base/field-wrapper/TextFieldWrapper";
import {
	getFieldFeedback,
	withRequiredHint,
} from "../base/footer-row/fieldFeedback";

type InputSelectProperties = {
	readonly allowedCharacters?: RegExp;
	readonly dataList?: readonly ListItem[];
	readonly isAlert?: boolean;
	readonly isShowBlankOption?: boolean;
	readonly labelAlign?: "left" | "right";
	readonly labelPlacement?: "left" | "top";
	readonly labelWidth?: number;
	/**
	Shown while value is "", which a required select doesn't accept.
	*/
	readonly placeholder?: string;
	readonly ref?: React.Ref<HTMLSelectElement>;
	readonly value: number | string | string[];
	readonly variant?: TextFieldVariant;
} & FieldWrapperProperties &
	SelectHTMLAttributes<HTMLSelectElement>;

const hasSelectedDisplayValue = (
	dataList: InputSelectProperties["dataList"],
	value: InputSelectProperties["value"],
	isShowBlankOption: boolean,
): boolean => {
	if (isShowBlankOption && value === "") return false;
	const selectedOption = dataList?.find(
		(item) => String(item.value) === String(value),
	);
	return (
		selectedOption !== undefined &&
		(selectedOption.display ?? selectedOption.value) !== ""
	);
};

// Implicit aria-role ⇒ 'combobox' or 'listbox'
// https://www.w3.org/TR/html-aria/#docconformance

const InputSelect = ({
	compact,
	dataList,
	disabled = false,
	endAdornment,
	endAdornmentProps,
	errors,
	fillAvailableHeight,
	footerEndAdornment,
	id,
	isAlert = false,
	isRequired,
	isShowBlankOption = false,
	isShowCounter,
	label,
	labelAlign,
	labelPlacement = "top",
	labelProps,
	labelWidth,
	maxLength,
	messageAdornment,
	messages,
	placeholder,
	ref,
	required = false,
	secondaryLabel,
	startAdornment,
	startAdornmentProps,
	variant = "outlined",
	...rest
}: InputSelectProperties): JSX.Element | null => {
	const currentId = useGetId(id);
	const temporaryRef = useRef<HTMLSelectElement>(null);
	const selectRef = ref ?? temporaryRef;
	useEffect(() => {
		if (!CSS.supports("appearance", "base-select")) return undefined;
		const select = document.querySelector(`#${CSS.escape(currentId)}`);
		const handleEscape = (event: KeyboardEvent): void => {
			if (event.key === "Escape" && select?.matches("select:open")) {
				event.stopPropagation();
			}
		};
		// Let the native picker close before modal document listeners see Escape.
		globalThis.addEventListener("keydown", handleEscape, { capture: true });
		return () => {
			globalThis.removeEventListener("keydown", handleEscape, true);
		};
	}, [currentId]);
	const isResolvedIsRequired = isRequired === true || required;
	const fieldMessages = withRequiredHint(messages, isResolvedIsRequired);
	const feedback = getFieldFeedback(
		{ compact, errors, isShowCounter, messages: fieldMessages },
		currentId,
		rest["aria-describedby"],
	);
	const WrapperComponent =
		labelPlacement === "left" ? HorizontalFieldWrapper : TextFieldWrapper;
	// commonProps includes wrapper props (errors, labelProps, etc.) plus select attrs
	const commonProperties = {
		...rest,
		counterId: feedback.counterId,
		disabled,
		errors,
		fillAvailableHeight,
		footerEndAdornment,
		isShowCounter,
		label,
		maxLength,
		messageAdornment,
		messageId: feedback.messageId,
		messages: fieldMessages,
		secondaryLabel,
		startAdornment,
		startAdornmentProps,
		...(compact !== undefined && { compact }),
		...(endAdornment !== undefined && { endAdornment }),
		...(endAdornmentProps !== undefined && { endAdornmentProps }),
		fieldLength: String(rest.value).length,
		isRequired: isResolvedIsRequired,
		labelProps: { ...labelProps, htmlFor: currentId },
	};

	return (
		<WrapperComponent
			{...commonProperties}
			variant={variant}
			{...(labelPlacement === "top" && {
				hasPlaceholder:
					Boolean(placeholder) ||
					hasSelectedDisplayValue(dataList, rest.value, isShowBlankOption),
			})}
			{...(labelPlacement === "left" && {
				labelAlign,
				labelWidth,
			})}
		>
			<SelectContainer>
				<StyledSelect
					{...rest}
					$isAlert={isAlert}
					aria-describedby={feedback.describedBy}
					aria-invalid={feedback.hasError || rest["aria-invalid"]}
					disabled={disabled}
					id={currentId}
					ref={selectRef}
					required={isResolvedIsRequired}
				>
					<SelectOptions
						dataList={dataList}
						isShowBlankOption={isShowBlankOption}
						placeholder={placeholder}
					/>
				</StyledSelect>
				<SelectArrow aria-hidden={true}>
					<ExpandIcon isAriaHidden={true} />
				</SelectArrow>
			</SelectContainer>
		</WrapperComponent>
	);
};
export default InputSelect;

const SelectOptions = ({
	dataList,
	isShowBlankOption,
	placeholder,
}: Pick<
	InputSelectProperties,
	"dataList" | "isShowBlankOption" | "placeholder"
>): JSX.Element => (
	<>
		{isShowBlankOption && !placeholder ? (
			<option aria-label="No selection" value="">
				{" "}
			</option>
		) : null}
		{placeholder ? <option value="">{placeholder}</option> : null}
		{dataList?.map((item) => (
			<option key={item.key} value={item.value}>
				{item.display ?? item.value}
			</option>
		))}
	</>
);

const SelectContainer = styled.div`
  position: relative;
  width: 100%;
`;

const SelectArrow = styled.span`
  position: absolute;
  inset-inline-end: 0.625rem;
  top: 50%;
  transform: translateY(calc(-50% + 1px));
  color: var(--text-field-trailing-color, var(--md-sys-color-on-surface-variant));
  display: flex;
  width: 1.5rem;
  height: 1.5rem;
  pointer-events: none;
`;

const StyledSelect = styled.select<{ $isAlert: boolean }>`
  height: 3.5rem;
  min-width: 0;
  font-size: var(--font-size-md);
  font-family: inherit;
  letter-spacing: 0.03125rem;
  color: ${({ $isAlert }) =>
		$isAlert
			? "var(--md-sys-color-on-tertiary-container)"
			: "var(--md-sys-color-on-surface)"};
  background-color: ${({ $isAlert }) =>
		$isAlert ? "var(--md-sys-color-tertiary-container)" : "transparent"};
  display: inline-flex;
  align-items: center;
  padding: 0 1.75rem 0 1rem;
  border: none;
  width: 100%;
  line-height: 1.5rem;
  appearance: none;

  option {
    color: var(--md-sys-color-on-surface);
    background: var(--md-sys-color-surface-container-low);
  }

  option:checked {
    color: var(--md-sys-color-on-secondary-container);
    background: var(--md-sys-color-secondary-container);
  }

  @supports (appearance: base-select) {
    &:not([multiple]):not([size]) {
      appearance: base-select;

      &::picker-icon {
        display: none;
      }

      &::picker(select) {
        appearance: base-select;
        max-height: min(20rem, 80dvh);
        padding: 0.25rem 0;
        border: 1px solid var(--md-sys-color-outline-variant);
        border-radius: var(--md-sys-shape-corner-small);
        color: var(--md-sys-color-on-surface);
        background: var(--md-sys-color-surface-container-low);
        box-shadow: var(--md-sys-elevation-level-2);
        overscroll-behavior: contain;
      }

      option {
        min-height: 3rem;
        padding: 0.75rem 1rem;
        font: inherit;
        cursor: pointer;
      }

      option:not(:checked):is(:hover, :focus-visible) {
        background: var(--md-sys-color-surface-container-high);
      }

      option:focus-visible {
        outline: 2px solid var(--md-sys-color-primary);
        outline-offset: -2px;
      }

      /* On the selected background, primary is too close in the high-contrast theme. */
      option:checked:focus-visible {
        outline-color: currentColor;
      }
    }
  }

  &:focus,
  &:focus-visible {
    outline: none;
  }

  &:disabled {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
    cursor: not-allowed;
  }

  &:disabled + span {
    color: color-mix(in srgb, var(--md-sys-color-on-surface) 38%, transparent);
  }
`;
