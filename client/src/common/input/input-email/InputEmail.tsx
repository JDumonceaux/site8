import type { JSX } from "react";

import InputBase, { type InputBaseProps } from "../base/input-base/InputBase";

type InputEmailProps = {
	readonly type?: "email";
} & Omit<
	InputBaseProps,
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
}: InputEmailProps): JSX.Element | null => (
	<InputBase autoComplete={autoComplete} type={type} {...rest} />
);
export default InputEmail;
