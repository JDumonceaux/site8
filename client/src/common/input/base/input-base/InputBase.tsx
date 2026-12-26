import useGetId from "@hooks/useGetId";
import {
	type ChangeEvent,
	type FocusEvent,
	type JSX,
	type KeyboardEvent,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import ClearAdornment from "../adornments/ClearAdornment";
import { createValueChangeEvent } from "../createValueChangeEvent";
import FieldWrapper, {
	type FieldWrapperProps as FieldWrapperProperties,
} from "../field-wrapper/FieldWrapper";
import HorizontalFieldWrapper from "../field-wrapper/HorizontalFieldWrapper";
import TextFieldWrapper from "../field-wrapper/TextFieldWrapper";
import {
	getFieldFeedback,
	withRequiredHint,
} from "../footer-row/fieldFeedback";
import {
	ComboboxEmpty,
	ComboboxList,
	ComboboxOption,
	ComboboxOptionDetail,
	ComboboxOptionValue,
	ComboboxRoot,
	StyledInput,
} from "./InputBaseLayout";
import type {
	InputAddProperties,
	InputDataListOption,
	InputRootProperties,
} from "./inputBaseTypes";

export type InputBaseProps = InputRootProperties &
	InputAddProperties &
	FieldWrapperProperties;

// The top layer keeps scrolling dialogs from clipping the list. Its anchor is
// the whole input row, so the list also spans any adornments.
const showSuggestions = (list: HTMLUListElement | null): void => {
	list?.showPopover({
		source: list.parentElement?.parentElement ?? undefined,
	});
};

const InputBase = ({
	allowedCharacters,
	compact,
	dataList,
	defaultValue = "",
	disabled = false,
	endAdornment,
	endAdornmentProps,
	errors,
	fillAvailableHeight,
	footerEndAdornment,
	id,
	inputRef,
	isAlert = false,
	isClearable = false,
	isError = false,
	isPathStyle = false,
	isRequired,
	isSearchBar = false,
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
	readOnlyText = "Read only",
	required = false,
	secondaryLabel,
	startAdornment,
	startAdornmentProps,
	type,
	value,
	variant = "outlined",
	...footerProperties
}: InputBaseProps): JSX.Element => {
	const generatedId = useGetId(id);
	const [uncontrolledInputValue, setUncontrolledInputValue] = useState(
		String(defaultValue),
	);
	const [isComboboxOpen, setIsComboboxOpen] = useState(false);
	const [activeOptionIndex, setActiveOptionIndex] = useState<null | number>(
		null,
	);
	const internalRef = useRef<HTMLInputElement>(null);
	const resolvedInputRef = inputRef ?? internalRef;
	const inputValue = String(value ?? uncontrolledInputValue);
	const fieldLength = inputValue.length;
	const isComboboxEnabled =
		type === "text" &&
		!disabled &&
		!readOnly &&
		Boolean(dataList?.data?.length);
	const listboxId = `${generatedId}-listbox`;
	const isResolvedIsRequired = isRequired === true || required;
	const fieldMessages = withRequiredHint(messages, isResolvedIsRequired);
	const prefixId = startAdornmentProps?.id ?? `${generatedId}-prefix`;
	const suffixId = endAdornmentProps?.id ?? `${generatedId}-suffix`;
	const adornmentDescription = [
		footerProperties["aria-describedby"],
		typeof startAdornment === "string" ? prefixId : undefined,
		typeof endAdornment === "string" ? suffixId : undefined,
	]
		.filter(Boolean)
		.join(" ");
	const feedback = getFieldFeedback(
		{ compact, errors, isShowCounter, messages: fieldMessages },
		generatedId,
		adornmentDescription,
	);
	const isInvalid = isError || feedback.hasError;

	const filteredOptions = useMemo(() => {
		if (!isComboboxEnabled) {
			return [];
		}

		const options = dataList?.data ?? [];
		const searchValue = inputValue.trim().toLowerCase();
		return searchValue === ""
			? options
			: options.filter(({ value: optionValue }) =>
					optionValue.toLowerCase().includes(searchValue),
				);
	}, [dataList, inputValue, isComboboxEnabled]);

	const emitChange = useCallback(
		(nextValue: string) => {
			onChange?.(createValueChangeEvent<HTMLInputElement>(nextValue));
		},
		[onChange],
	);

	const applyValue = useCallback(
		(nextValue: string) => {
			if (value === undefined) {
				setUncontrolledInputValue(nextValue);
			}

			emitChange(nextValue);
		},
		[emitChange, value],
	);

	const handleChange = useCallback(
		(e: ChangeEvent<HTMLInputElement>) => {
			const { target } = e;
			let newValue = target.value;
			if (allowedCharacters) {
				newValue = Array.from(newValue)
					.filter((ch) => allowedCharacters.test(ch))
					.join("");
				target.value = newValue;
			}
			if (value === undefined) {
				setUncontrolledInputValue(newValue);
			}
			if (isComboboxEnabled) {
				setIsComboboxOpen(true);
				setActiveOptionIndex(null);
			}
			onChange?.(e);
		},
		[allowedCharacters, isComboboxEnabled, onChange, value],
	);

	const handleClear = useCallback(() => {
		applyValue("");
		const element = document.querySelector<HTMLInputElement>(
			`#${CSS.escape(generatedId)}`,
		);
		element?.focus();
		setIsComboboxOpen(false);
		setActiveOptionIndex(null);
	}, [applyValue, generatedId]);

	const handleOptionSelect = useCallback(
		(option: InputDataListOption) => {
			applyValue(option.value);
			dataList?.onSelect?.(option);
			setIsComboboxOpen(false);
			setActiveOptionIndex(null);
			const element = document.querySelector<HTMLInputElement>(
				`#${CSS.escape(generatedId)}`,
			);
			element?.focus();
		},
		[applyValue, dataList, generatedId],
	);

	const handleInputFocus = useCallback(
		(event: FocusEvent<HTMLInputElement>) => {
			if (isComboboxEnabled) {
				setIsComboboxOpen(true);
				setActiveOptionIndex(null);
			}

			const inputOnFocus = footerProperties.onFocus;
			inputOnFocus?.(event);
		},
		[footerProperties.onFocus, isComboboxEnabled],
	);

	const handleInputBlur = useCallback(
		(event: FocusEvent<HTMLInputElement>) => {
			setIsComboboxOpen(false);
			setActiveOptionIndex(null);

			const inputOnBlur = footerProperties.onBlur;
			inputOnBlur?.(event);
		},
		[footerProperties.onBlur],
	);

	const handleInputKeyDown = useCallback(
		(event: KeyboardEvent<HTMLInputElement>) => {
			if (isComboboxEnabled) {
				const totalOptions = filteredOptions.length;

				switch (event.key) {
					case "ArrowDown": {
						event.preventDefault();
						setIsComboboxOpen(true);
						setActiveOptionIndex((previousIndex) => {
							if (totalOptions === 0) {
								return null;
							}

							return previousIndex === null
								? 0
								: (previousIndex + 1) % totalOptions;
						});

						break;
					}
					case "ArrowUp": {
						event.preventDefault();
						setIsComboboxOpen(true);
						setActiveOptionIndex((previousIndex) => {
							if (totalOptions === 0) {
								return null;
							}

							return previousIndex === null
								? totalOptions - 1
								: (previousIndex - 1 + totalOptions) % totalOptions;
						});

						break;
					}
					case "Enter": {
						if (
							!isComboboxOpen ||
							activeOptionIndex === null ||
							activeOptionIndex >= totalOptions
						) {
							break;
						}

						event.preventDefault();
						handleOptionSelect(filteredOptions[activeOptionIndex]);

						break;
					}
					case "Escape": {
						if (isComboboxOpen) {
							event.preventDefault();
							event.stopPropagation();
						}
						setIsComboboxOpen(false);
						setActiveOptionIndex(null);

						break;
					}
					// No default
				}
			}

			const inputOnKeyDown = footerProperties.onKeyDown;
			inputOnKeyDown?.(event);
		},
		[
			activeOptionIndex,
			filteredOptions,
			footerProperties.onKeyDown,
			handleOptionSelect,
			isComboboxEnabled,
			isComboboxOpen,
		],
	);

	useLayoutEffect(() => {
		if (!isComboboxOpen || activeOptionIndex === null) return;
		const optionId = `${listboxId}-option-${String(activeOptionIndex)}`;
		document
			.querySelector(`#${CSS.escape(optionId)}`)
			?.scrollIntoView({ block: "nearest" });
	}, [activeOptionIndex, isComboboxOpen, listboxId]);

	const fieldWrapperProperties = {
		...footerProperties,
		counterId: feedback.counterId,
		disabled,
		endAdornmentProps: { ...endAdornmentProps, id: suffixId },
		fillAvailableHeight,
		footerEndAdornment,
		isShowCounter,
		label,
		maxLength,
		messageId: feedback.messageId,
		messages: fieldMessages,
		secondaryLabel: [secondaryLabel, readOnly ? `(${readOnlyText})` : undefined]
			.filter(Boolean)
			.join(" "),
		startAdornment,
		startAdornmentProps: { ...startAdornmentProps, id: prefixId },
		...(messageAdornment !== undefined && { messageAdornment }),
		...(compact !== undefined && { compact }),
		endAdornment:
			isClearable && !disabled && !readOnly && fieldLength > 0 ? (
				<>
					<ClearAdornment onClick={handleClear} />
					{endAdornment}
				</>
			) : (
				endAdornment
			),
		...(errors !== undefined && { errors }),
		labelProps: {
			...labelProps,
			htmlFor: generatedId,
			id: `${generatedId}-label`,
		},
	};

	const isUsesTextField =
		type === "text" || (type === "date" && labelPlacement === "top");
	const NonTextFieldWrapper =
		labelPlacement === "left" ? HorizontalFieldWrapper : FieldWrapper;
	const WrapperComponent = isUsesTextField
		? TextFieldWrapper
		: NonTextFieldWrapper;

	return (
		<WrapperComponent
			{...fieldWrapperProperties}
			fieldLength={fieldLength}
			{...(isUsesTextField && {
				hasPlaceholder:
					type === "date" || Boolean(footerProperties.placeholder),
				isSearchBar,
				variant,
			})}
			isRequired={isResolvedIsRequired}
			{...(!isUsesTextField &&
				labelPlacement === "left" && {
					labelAlign,
					labelWidth,
				})}
		>
			<ComboboxRoot>
				{/* eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- a datalist cannot show the styled suggestions */}
				<StyledInput
					$isAlert={isAlert}
					$isPathStyle={isPathStyle}
					aria-autocomplete={isComboboxEnabled ? "list" : undefined}
					aria-controls={isComboboxEnabled ? listboxId : undefined}
					aria-expanded={isComboboxEnabled ? isComboboxOpen : undefined}
					autoComplete="off"
					{...footerProperties}
					aria-activedescendant={
						isComboboxEnabled &&
						isComboboxOpen &&
						activeOptionIndex !== null &&
						activeOptionIndex < filteredOptions.length
							? `${listboxId}-option-${String(activeOptionIndex)}`
							: undefined
					}
					aria-describedby={feedback.describedBy}
					aria-invalid={isInvalid || footerProperties["aria-invalid"]}
					disabled={disabled}
					id={generatedId}
					maxLength={maxLength}
					onBlur={handleInputBlur}
					onChange={handleChange}
					onFocus={handleInputFocus}
					onKeyDown={handleInputKeyDown}
					placeholder={
						type === "text"
							? footerProperties.placeholder
							: (footerProperties.placeholder ?? " ")
					}
					readOnly={readOnly}
					ref={resolvedInputRef}
					required={isResolvedIsRequired}
					role={isComboboxEnabled ? "combobox" : footerProperties.role}
					tabIndex={footerProperties.tabIndex ?? 0}
					type={type}
					value={inputValue}
				/>
				{isComboboxEnabled && isComboboxOpen ? (
					// eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- a datalist cannot show the styled suggestions
					<ComboboxList
						aria-label={`${label ?? footerProperties["aria-label"] ?? "Text"} suggestions`}
						id={listboxId}
						popover="manual"
						ref={showSuggestions}
						role="listbox"
					>
						{filteredOptions.length > 0 ? (
							filteredOptions.map((option, index) => {
								const {
									detail,
									displayValue,
									key,
									value: optionValue,
								} = option;
								const isActive = activeOptionIndex === index;

								return (
									// eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- a datalist cannot show the styled suggestions
									<ComboboxOption
										$isActive={isActive}
										aria-selected={isActive}
										id={`${listboxId}-option-${String(index)}`}
										key={key}
										onClick={() => {
											handleOptionSelect(option);
										}}
										onKeyDown={(event) => {
											if (!(event.key === "Enter" || event.key === " ")) {
												return;
											}

											event.preventDefault();
											handleOptionSelect(option);
										}}
										onMouseDown={(event) => {
											event.preventDefault();
										}}
										onMouseEnter={() => {
											setActiveOptionIndex(index);
										}}
										onMouseLeave={() => {
											setActiveOptionIndex(null);
										}}
										role="option"
										tabIndex={-1}
									>
										<ComboboxOptionValue>
											{displayValue ?? optionValue}
										</ComboboxOptionValue>
										{detail ? (
											<ComboboxOptionDetail>{detail}</ComboboxOptionDetail>
										) : null}
									</ComboboxOption>
								);
							})
						) : (
							// eslint-disable-next-line jsx-a11y/prefer-tag-over-role -- a datalist cannot show the styled suggestions
							<ComboboxEmpty aria-disabled={true} role="option">
								No matches
							</ComboboxEmpty>
						)}
					</ComboboxList>
				) : null}
			</ComboboxRoot>
		</WrapperComponent>
	);
};
export default InputBase;
