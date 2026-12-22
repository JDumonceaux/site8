import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type Properties = {
	readonly type?: "text";
} & Omit<
	InputBaseProperties,
	| "height"
	| "labelAlign"
	| "labelPlacement"
	| "labelWidth"
	| "max"
	| "min"
	| "mozactionhint"
	| "src"
	| "step"
	| "type"
	| "width"
>;

// Remove: 'height', max, min, mozactionhint, 'src', 'step', 'width'
// Valid: autocomplete, maxlength, minlength, pattern, placeholder, readonly, required, size, list, value,
// spellcheck, autocorrect, enterkeyhint
// Deprecated: mozactionhint - use enterkeyhint

// Accessibility
// No aria-role is required. The default, inferred type is 'textbox'.
// With a list, 'combobox' is inferred.

const InputText = ({
	type = "text",
	...rest
}: Properties): JSX.Element | null => <InputBase type={type} {...rest} />;
export default InputText;
