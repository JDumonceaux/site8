import type { JSX } from "react";

import InputBase, {
	type InputBaseProps as InputBaseProperties,
} from "../base/input-base/InputBase";

type Properties = {
	readonly type?: "email";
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

// Accessibility: the inferred role is 'textbox'; browsers validate the format.

const InputEmail = ({
	autoComplete = "email",
	type = "email",
	...rest
}: Properties): JSX.Element | null => (
	<InputBase autoComplete={autoComplete} type={type} {...rest} />
);
export default InputEmail;
