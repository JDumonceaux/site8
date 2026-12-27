import useGetId from "@hooks/useGetId";
import {
	type ChangeEvent,
	type FocusEvent,
	type JSX,
	type KeyboardEvent,
	useState,
} from "react";
import ClearAdornment from "../adornments/ClearAdornment";
import { canClear } from "../adornments/canClear";
import { createValueChangeEvent } from "../createValueChangeEvent";
import type { FieldWrapperProps as FieldWrapperProperties } from "../field-wrapper/FieldWrapper";
import {
	getFieldFeedback,
	withRequiredHint,
} from "../footer-row/fieldFeedback";
import ComboboxSuggestions from "./ComboboxSuggestions";
import { ComboboxRoot, StyledInput } from "./InputBaseLayout";
import InputWrapper from "./InputWrapper";
import type {
	InputAddProperties,
	InputDataListOption,
	InputRootProperties,
} from "./inputBaseTypes";
import { useCombobox } from "./useCombobox";

export type InputBaseProps = InputRootProperties &
	InputAddProperties &
	FieldWrapperProperties;

const useInputValue = (
	value: InputBaseProps["value"],
	defaultValue: InputBaseProps["defaultValue"] = "",
): readonly [string, (nextValue: string) => void] => {
	const [uncontrolledValue, setUncontrolledValue] = useState(
		String(defaultValue),
	);
	const setValue = (nextValue: string): void => {
		if (value === undefined) {
			setUncontrolledValue(nextValue);
		}
	};
	return [String(value ?? uncontrolledValue), setValue];
};

const getAdornments = (
	inputId: string,
	{
		"aria-describedby": description,
		endAdornment,
		endAdornmentProps,
		startAdornment,
		startAdornmentProps,
	}: Pick<
		InputBaseProps,
		| "aria-describedby"
		| "endAdornment"
		| "endAdornmentProps"
		| "startAdornment"
		| "startAdornmentProps"
	>,
) => {
	const prefixId = startAdornmentProps?.id ?? `${inputId}-prefix`;
	const suffixId = endAdornmentProps?.id ?? `${inputId}-suffix`;
	return {
		describedBy: [
			description,
			typeof startAdornment === "string" ? prefixId : undefined,
			typeof endAdornment === "string" ? suffixId : undefined,
		]
			.filter(Boolean)
			.join(" "),
		endAdornmentProps: { ...endAdornmentProps, id: suffixId },
		startAdornmentProps: { ...startAdornmentProps, id: prefixId },
	};
};

const getSecondaryLabel = (
	secondaryLabel: string | undefined,
	isReadOnly: boolean,
	readOnlyText = "Read only",
): string =>
	[secondaryLabel, isReadOnly ? `(${readOnlyText})` : undefined]
		.filter(Boolean)
		.join(" ");

/**
Inputs other than text get a blank placeholder, so that styles can tell when
they are empty.
*/
const getPlaceholder = ({
	placeholder,
	type,
}: Pick<InputBaseProps, "placeholder" | "type">): string | undefined =>
	type === "text" ? placeholder : (placeholder ?? " ");

const InputBase = ({
	allowedCharacters,
	compact,
	dataList,
	defaultValue,
	disabled = false,
	endAdornment,
	endAdornmentProps,
	errors,
	fillAvailableHeight,
	footerEndAdornment,
	id,
	inputRef,
	isAlert = false,
	isClearable,
	isError = false,
	isPathStyle = false,
	isRequired,
	isSearchBar,
	isShowCounter,
	label,
	labelAlign,
	labelPlacement = "top",
	labelProps,
	labelWidth,
	maxLength,
	messageAdornment,
	messages,
	onChange,
	readOnly = false,
	readOnlyText,
	required,
	secondaryLabel,
	startAdornment,
	startAdornmentProps,
	type,
	value,
	variant,
	...footerProperties
}: InputBaseProps): JSX.Element => {
	const generatedId = useGetId(id);
	const [inputValue, setInputValue] = useInputValue(value, defaultValue);
	const listboxId = `${generatedId}-listbox`;
	const isResolvedIsRequired = [isRequired, required].some(Boolean);
	const fieldMessages = withRequiredHint(messages, isResolvedIsRequired);
	const adornments = getAdornments(generatedId, {
		"aria-describedby": footerProperties["aria-describedby"],
		endAdornment,
		endAdornmentProps,
		startAdornment,
		startAdornmentProps,
	});
	const feedback = getFieldFeedback(
		{ compact, errors, isShowCounter, messages: fieldMessages },
		generatedId,
		adornments.describedBy,
	);

	const applyValue = (nextValue: string) => {
		setInputValue(nextValue);
		onChange?.(createValueChangeEvent<HTMLInputElement>(nextValue));
	};

	const focusInput = () => {
		document
			.querySelector<HTMLInputElement>(`#${CSS.escape(generatedId)}`)
			?.focus();
	};

	const options = dataList?.data;
	const isComboboxEnabled = [
		type === "text",
		!disabled,
		!readOnly,
		options?.length,
	].every(Boolean);
	const combobox = useCombobox({
		data: options,
		inputValue,
		isEnabled: isComboboxEnabled,
		listboxId,
		onSelect: (option: InputDataListOption) => {
			applyValue(option.value);
			dataList?.onSelect?.(option);
			focusInput();
		},
	});

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const { target } = e;
		if (allowedCharacters) {
			target.value = Array.from(target.value)
				.filter((ch) => allowedCharacters.test(ch))
				.join("");
		}
		setInputValue(target.value);
		combobox.open();
		onChange?.(e);
	};

	const handleClear = () => {
		applyValue("");
		focusInput();
		combobox.close();
	};

	const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
		combobox.open();

		const inputOnFocus = footerProperties.onFocus;
		inputOnFocus?.(event);
	};

	const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
		combobox.close();

		const inputOnBlur = footerProperties.onBlur;
		inputOnBlur?.(event);
	};

	const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
		combobox.handleKeyDown(event);

		const inputOnKeyDown = footerProperties.onKeyDown;
		inputOnKeyDown?.(event);
	};

	return (
		<InputWrapper
			{...footerProperties}
			compact={compact}
			counterId={feedback.counterId}
			disabled={disabled}
			endAdornment={
				canClear({
					hasValue: inputValue !== "",
					isClearable,
					isDisabled: disabled,
					isReadOnly: readOnly,
				}) ? (
					<>
						<ClearAdornment onClick={handleClear} />
						{endAdornment}
					</>
				) : (
					endAdornment
				)
			}
			endAdornmentProps={adornments.endAdornmentProps}
			errors={errors}
			fieldLength={inputValue.length}
			fillAvailableHeight={fillAvailableHeight}
			footerEndAdornment={footerEndAdornment}
			hasPlaceholder={Boolean(footerProperties.placeholder)}
			isRequired={isResolvedIsRequired}
			isSearchBar={isSearchBar}
			isShowCounter={isShowCounter}
			label={label}
			labelAlign={labelAlign}
			labelPlacement={labelPlacement}
			labelProps={{
				...labelProps,
				htmlFor: generatedId,
				id: `${generatedId}-label`,
			}}
			labelWidth={labelWidth}
			maxLength={maxLength}
			messageAdornment={messageAdornment}
			messageId={feedback.messageId}
			messages={fieldMessages}
			secondaryLabel={getSecondaryLabel(secondaryLabel, readOnly, readOnlyText)}
			startAdornment={startAdornment}
			startAdornmentProps={adornments.startAdornmentProps}
			type={type}
			variant={variant}
		>
			<ComboboxRoot>
				<StyledInput
					$isAlert={isAlert}
					$isPathStyle={isPathStyle}
					{...combobox.inputProps}
					autoComplete="off"
					{...footerProperties}
					aria-activedescendant={combobox.activeOptionId}
					aria-describedby={feedback.describedBy}
					aria-invalid={
						isError || feedback.hasError || footerProperties["aria-invalid"]
					}
					disabled={disabled}
					id={generatedId}
					maxLength={maxLength}
					onBlur={handleInputBlur}
					onChange={handleChange}
					onFocus={handleInputFocus}
					onKeyDown={handleInputKeyDown}
					placeholder={getPlaceholder({
						placeholder: footerProperties.placeholder,
						type,
					})}
					readOnly={readOnly}
					ref={inputRef}
					required={isResolvedIsRequired}
					role={isComboboxEnabled ? "combobox" : footerProperties.role}
					tabIndex={footerProperties.tabIndex ?? 0}
					type={type}
					value={inputValue}
				/>
				<ComboboxSuggestions
					combobox={combobox}
					id={listboxId}
					inputAriaLabel={footerProperties["aria-label"]}
					inputLabel={label}
				/>
			</ComboboxRoot>
		</InputWrapper>
	);
};
export default InputBase;
