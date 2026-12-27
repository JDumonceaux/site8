import type { ComponentProps, JSX } from "react";
import FieldWrapper from "../field-wrapper/FieldWrapper";
import HorizontalFieldWrapper from "../field-wrapper/HorizontalFieldWrapper";
import TextFieldWrapper from "../field-wrapper/TextFieldWrapper";
import type { InputAddProperties } from "./inputBaseTypes";

type InputWrapperProps = ComponentProps<typeof TextFieldWrapper> &
	Pick<
		InputAddProperties,
		"labelAlign" | "labelPlacement" | "labelWidth" | "type"
	>;

/**
Text fields have a floating label. Other inputs have it above or to the left.
*/
const InputWrapper = ({
	hasPlaceholder,
	isSearchBar,
	labelAlign,
	labelPlacement,
	labelWidth,
	type,
	variant,
	...properties
}: InputWrapperProps): JSX.Element => {
	const isTextField =
		type === "text" ||
		((type === "date" || type === "number") && labelPlacement === "top");

	if (isTextField) {
		return (
			<TextFieldWrapper
				{...properties}
				hasPlaceholder={type === "date" || hasPlaceholder}
				isSearchBar={isSearchBar}
				variant={variant}
			/>
		);
	}
	return labelPlacement === "left" ? (
		<HorizontalFieldWrapper
			{...properties}
			labelAlign={labelAlign}
			labelWidth={labelWidth}
		/>
	) : (
		<FieldWrapper {...properties} />
	);
};

export default InputWrapper;
